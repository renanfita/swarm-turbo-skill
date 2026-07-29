#!/usr/bin/env bash
# Swarm Turbo Phase 0 - enumerate the subagent types actually available here.
#
# Reads enabledPlugins from the Claude Code settings files, then enumerates agent
# definitions from every source Claude Code loads, in precedence order:
#   1. .claude/agents/          (project)
#   2. $CLAUDE_CONFIG_DIR/agents/ or ~/.claude/agents/   (user)
#   3. enabled plugins' agents/ (plugin, addressed as plugin-name:agent-name)
#
# Agents belonging to DISABLED plugins are excluded - they are not valid
# subagent_type values even though the files exist on disk.
#
# Usage:  bash discover-agents.sh [project_root]
# Output: TSV -> agent  model  scope  subagent_type-to-use  sources
#
# Requires: bash 4+, and jq if you want plugin enumeration (falls back gracefully).

set -uo pipefail

PROJECT_ROOT="${1:-$PWD}"
CFG_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"

have_jq=1
command -v jq >/dev/null 2>&1 || have_jq=0

frontmatter_field() { # $1=file $2=field
  awk -v field="$2" '
    NR==1 && $0!="---" { exit }
    NR==1 { infm=1; next }
    infm && $0=="---" { exit }
    infm {
      key=field ":"
      if (index($0, key)==1) {
        v=substr($0, length(key)+1)
        gsub(/^[ \t]+|[ \t]+$/, "", v)
        gsub(/^["'"'"']|["'"'"']$/, "", v)
        print v; exit
      }
    }
  ' "$1" 2>/dev/null
}

declare -A SEEN_KEY=()
ROWS=""
add_row() { # name model scope use sources
  local key="$4"
  [[ -n "${SEEN_KEY[$key]:-}" ]] && return
  SEEN_KEY[$key]=1
  ROWS+="$1\t$2\t$3\t$4\t$5\n"
}

scan_dir() { # $1=dir $2=scope $3=source $4=plugin-prefix-or-empty
  local dir="$1" scope="$2" source="$3" prefix="$4"
  [[ -d "$dir" ]] || return 0
  while IFS= read -r -d '' f; do
    local base rel scoped model
    base="$(basename "${f%.md}")"
    model="$(frontmatter_field "$f" model)"; model="${model:-inherit}"
    if [[ -n "$prefix" ]]; then
      rel="${f#"$dir"/}"; rel="${rel%.md}"
      scoped="${prefix}:${rel//\//:}"
    else
      scoped="$base"
    fi
    add_row "$base" "$model" "$scope" "$scoped" "$source"
  done < <(find "$dir" -type f -name '*.md' -print0 2>/dev/null)
}

# 1. project + 2. user
# Skip the project scan when it resolves to the same directory as the user scope,
# which happens when Claude Code is started from the home directory.
PROJ_AGENTS="$(cd "$PROJECT_ROOT/.claude/agents" 2>/dev/null && pwd -P || true)"
USER_AGENTS="$(cd "$CFG_DIR/agents"              2>/dev/null && pwd -P || true)"
[[ -n "$PROJ_AGENTS" && "$PROJ_AGENTS" != "$USER_AGENTS" ]] && scan_dir "$PROJ_AGENTS" project project ""
[[ -n "$USER_AGENTS" ]] && scan_dir "$USER_AGENTS" user user ""

# 3. plugins
DISABLED=""
if [[ $have_jq -eq 1 ]]; then
  for sf in "$CFG_DIR/settings.json" "$CFG_DIR/settings.local.json" \
            "$PROJECT_ROOT/.claude/settings.json" "$PROJECT_ROOT/.claude/settings.local.json"; do
    [[ -f "$sf" ]] || continue
    while IFS=$'\t' read -r pkey pval; do
      [[ -z "$pkey" ]] && continue
      if [[ "$pval" != "true" ]]; then DISABLED+="$pkey "; continue; fi
      pname="${pkey%@*}"; market="${pkey##*@}"
      [[ "$pname" == "$pkey" ]] && market="local"
      for d in "$CFG_DIR/plugins/marketplaces/$market/plugins/$pname" \
               "$CFG_DIR/plugins/marketplaces/$market/$pname" \
               "$CFG_DIR/plugins/cache/$market/plugins/$pname" \
               "$CFG_DIR/plugins/$market/$pname" \
               "$CFG_DIR/plugins/local/$pname"; do
        if [[ -d "$d/agents" ]]; then scan_dir "$d/agents" plugin "$pname" "$pname"; break; fi
      done
    done < <(jq -r '(.enabledPlugins // {}) | to_entries[] | "\(.key)\t\(.value)"' "$sf" 2>/dev/null)
  done
else
  echo "# WARNING: jq not found - plugin agents were NOT enumerated." >&2
  echo "# Install jq, or run the PowerShell variant, or read enabledPlugins manually." >&2
fi

printf '# Swarm Turbo Phase 0 - available subagent types\n'
printf '# project: %s\n' "$PROJECT_ROOT"
printf '# builtins: Explore, Plan, general-purpose, fork\n#\n'
printf '# agent\tmodel\tscope\tsubagent_type to use\tsources\n'
printf '%b' "$ROWS" | sort -t$'\t' -k3,3 -k1,1

total=$(printf '%b' "$ROWS" | grep -c . || true)
distinct=$(printf '%b' "$ROWS" | awk -F'\t' 'NF{print $1}' | sort -u | grep -c . || true)
printf '#\n# %s distinct agents across %s addressable ids\n' "$distinct" "$total"

dupes=$(printf '%b' "$ROWS" | awk -F'\t' '$3=="plugin"{print $1}' | sort | uniq -d)
if [[ -n "$dupes" ]]; then
  printf '# ambiguous names - ALWAYS use the scoped id for these:\n'
  while read -r d; do
    [[ -z "$d" ]] && continue
    ids=$(printf '%b' "$ROWS" | awk -F'\t' -v n="$d" '$3=="plugin" && $1==n {printf "%s ", $4}')
    printf '#   %s -> %s\n' "$d" "$ids"
  done <<< "$dupes"
fi
[[ -n "$DISABLED" ]] && printf '# disabled plugins (their agents are NOT available): %s\n' "$DISABLED"
exit 0
