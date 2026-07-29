<#
.SYNOPSIS
  Swarm Turbo Phase 0 - enumerate the subagent types actually available in this environment.

.DESCRIPTION
  Reads enabledPlugins from the Claude Code settings files, then enumerates agent
  definitions from every source Claude Code loads, in precedence order:

    1. .claude/agents/           (project, wins on name collision)
    2. ~/.claude/agents/         (user)
    3. enabled plugins' agents/  (plugin, addressed as plugin-name:agent-name)

  Disabled plugins are excluded, which is the whole point: an agent that exists on
  disk but belongs to a disabled plugin is NOT a valid subagent_type.

.OUTPUTS
  TSV to stdout: agent <TAB> model <TAB> scope <TAB> sources
  Plus a BUILTINS line and a summary on stderr-free stdout.

.EXAMPLE
  powershell -NoProfile -File "$env:USERPROFILE\.claude\skills\swarm-turbo\scripts\discover-agents.ps1"
  powershell -NoProfile -File .\discover-agents.ps1 -Json
#>
[CmdletBinding()]
param(
    [string] $ProjectRoot = (Get-Location).Path,
    [switch] $Json
)

$ErrorActionPreference = 'Stop'

function Get-ClaudeConfigDir {
    if ($env:CLAUDE_CONFIG_DIR -and (Test-Path $env:CLAUDE_CONFIG_DIR)) { return $env:CLAUDE_CONFIG_DIR }
    return (Join-Path $HOME '.claude')
}

function Read-JsonFile([string] $Path) {
    if (-not (Test-Path $Path)) { return $null }
    try { return (Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json) }
    catch { Write-Warning "Could not parse $Path : $($_.Exception.Message)"; return $null }
}

function Get-Frontmatter([string] $Path) {
    $result = @{ model = ''; description = ''; tools = '' }
    try { $text = Get-Content -LiteralPath $Path -Raw -Encoding UTF8 } catch { return $result }
    if ($text -match '(?ms)\A---\s*\r?\n(.*?)\r?\n---') {
        $fm = $Matches[1]
        if ($fm -match '(?m)^model:\s*(.+?)\s*$')       { $result.model = $Matches[1].Trim('"''') }
        if ($fm -match '(?m)^tools:\s*(.+?)\s*$')       { $result.tools = $Matches[1].Trim() }
        if ($fm -match '(?m)^description:\s*(.+?)\s*$') { $result.description = $Matches[1].Trim('"''') }
    }
    return $result
}

$cfgDir = Get-ClaudeConfigDir

# ---------------------------------------------------------------- enabled plugins
$enabled = @{}
foreach ($f in @(
        (Join-Path $cfgDir 'settings.json'),
        (Join-Path $cfgDir 'settings.local.json'),
        (Join-Path $ProjectRoot '.claude\settings.json'),
        (Join-Path $ProjectRoot '.claude\settings.local.json'))) {
    $j = Read-JsonFile $f
    if ($null -ne $j -and $j.PSObject.Properties.Name -contains 'enabledPlugins') {
        foreach ($p in $j.enabledPlugins.PSObject.Properties) { $enabled[$p.Name] = [bool]$p.Value }
    }
}

# ---------------------------------------------------------------- collect agents
$agents = @{}   # key -> record

function Add-Agent($Name, $Scope, $Source, $File, $ScopedId) {
    $fm  = Get-Frontmatter $File
    $key = if ($ScopedId) { $ScopedId } else { "$Scope::$Name" }
    if (-not $agents.ContainsKey($key)) {
        $agents[$key] = [pscustomobject]@{
            agent    = $Name
            scoped   = $ScopedId
            scope    = $Scope
            model    = $fm.model
            tools    = $fm.tools
            sources  = New-Object System.Collections.Generic.List[string]
            file     = $File
        }
    }
    if (-not $agents[$key].sources.Contains($Source)) { $agents[$key].sources.Add($Source) }
    if (-not $agents[$key].model -and $fm.model) { $agents[$key].model = $fm.model }
}

function Resolve-OrNull([string] $Path) {
    try { return (Resolve-Path -LiteralPath $Path -ErrorAction Stop).ProviderPath } catch { return $null }
}

$projAgents = Resolve-OrNull (Join-Path $ProjectRoot '.claude\agents')
$userAgents = Resolve-OrNull (Join-Path $cfgDir 'agents')

# 1. project agents - skipped when the project root IS the config dir's parent,
#    otherwise the same directory would be reported twice
if ($projAgents -and $projAgents -ne $userAgents) {
    Get-ChildItem -LiteralPath $projAgents -Filter '*.md' -Recurse -File -ErrorAction SilentlyContinue |
        ForEach-Object { Add-Agent $_.BaseName 'project' 'project' $_.FullName $null }
}

# 2. user agents
if ($userAgents) {
    Get-ChildItem -LiteralPath $userAgents -Filter '*.md' -Recurse -File -ErrorAction SilentlyContinue |
        ForEach-Object { Add-Agent $_.BaseName 'user' 'user' $_.FullName $null }
}

# 3. plugin agents, enabled plugins only
$pluginsRoot = Join-Path $cfgDir 'plugins'
$skippedDisabled = @()
foreach ($entry in $enabled.GetEnumerator()) {
    if (-not $entry.Value) { $skippedDisabled += $entry.Key; continue }
    $parts  = $entry.Key -split '@', 2
    $pName  = $parts[0]
    $market = if ($parts.Count -gt 1) { $parts[1] } else { 'local' }

    $candidates = @(
        (Join-Path $pluginsRoot "marketplaces\$market\plugins\$pName"),
        (Join-Path $pluginsRoot "marketplaces\$market\$pName"),
        (Join-Path $pluginsRoot "cache\$market\plugins\$pName"),
        (Join-Path $pluginsRoot "$market\$pName"),
        (Join-Path $pluginsRoot "local\$pName")
    )
    foreach ($dir in $candidates) {
        $agentsDir = Join-Path $dir 'agents'
        if (-not (Test-Path $agentsDir)) { continue }
        Get-ChildItem -LiteralPath $agentsDir -Filter '*.md' -Recurse -File -ErrorAction SilentlyContinue |
            ForEach-Object {
                # plugin subfolders become part of the scoped id
                $rel = $_.FullName.Substring($agentsDir.Length).TrimStart('\','/')
                $rel = [System.IO.Path]::ChangeExtension($rel, $null).TrimEnd('.')
                $scopedId = ($pName + ':' + ($rel -replace '[\\/]', ':'))
                Add-Agent $_.BaseName 'plugin' $pName $_.FullName $scopedId
            }
        break
    }
}

# ---------------------------------------------------------------- output
$rows = $agents.Values | Sort-Object @{e={$_.scope}}, @{e={$_.agent}}

if ($Json) {
    [pscustomobject]@{
        generatedFor    = $ProjectRoot
        builtins        = @('Explore','Plan','general-purpose','fork')
        agents          = $rows
        disabledPlugins = $skippedDisabled
    } | ConvertTo-Json -Depth 6
    return
}

Write-Output "# Swarm Turbo Phase 0 - available subagent types"
Write-Output "# project: $ProjectRoot"
Write-Output "# builtins: Explore, Plan, general-purpose, fork"
Write-Output "#"
Write-Output "# agent`tmodel`tscope`tsubagent_type to use`tsources"

foreach ($r in $rows) {
    $use = if ($r.scoped) { $r.scoped } else { $r.agent }
    $model = if ($r.model) { $r.model } else { 'inherit' }
    Write-Output ("{0}`t{1}`t{2}`t{3}`t{4}" -f $r.agent, $model, $r.scope, $use, ($r.sources -join ','))
}

$dupes = $rows | Where-Object { $_.scope -eq 'plugin' } | Group-Object agent | Where-Object { $_.Count -gt 1 }
$distinct = ($rows | Select-Object -ExpandProperty agent -Unique).Count
Write-Output "#"
Write-Output ("# {0} distinct agents across {1} addressable ids ({2} project, {3} user, {4} plugin)" -f `
    $distinct,
    $rows.Count,
    ($rows | Where-Object { $_.scope -eq 'project' }).Count,
    ($rows | Where-Object { $_.scope -eq 'user'    }).Count,
    ($rows | Where-Object { $_.scope -eq 'plugin'  }).Count)
if ($dupes) {
    Write-Output "# ambiguous names - ALWAYS use the scoped id for these:"
    foreach ($d in $dupes) { Write-Output ("#   {0} -> {1}" -f $d.Name, (($d.Group | ForEach-Object { $_.scoped }) -join ', ')) }
}
if ($skippedDisabled.Count) {
    Write-Output ("# disabled plugins (their agents are NOT available): {0}" -f ($skippedDisabled -join ', '))
}
