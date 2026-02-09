# Contributing to Swarm Turbo

Thank you for your interest in contributing to Swarm Turbo! This document provides guidelines and instructions.

## How to Contribute

### Reporting Issues

- Check if the issue already exists
- Provide a clear title and description
- Include:
  - Swarm Turbo version
  - Claude Code version
  - Installed plugins (claude plugin list)
  - Full error message or unexpected behavior
  - Steps to reproduce
- Tag appropriately (bug, enhancement, documentation, etc.)

### Suggesting Enhancements

- **New Agent Types:** Propose new specialized agents with clear use cases
- **Orchestration Patterns:** Share new swarm patterns you've discovered
- **Domain Detection:** Suggest improvements to keyword/pattern detection
- **Synthesis Improvements:** Ideas for better conflict resolution or correlation

### Submitting Changes

1. **Fork the repository**

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow existing code/documentation style
   - Update relevant documentation
   - Test your changes thoroughly

4. **Commit your changes**
   ```bash
   git commit -m "Add: description of your changes"
   ```
   Use conventional commit format:
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation only
   - `refactor:` Code refactoring
   - `test:` Adding tests
   - `chore:` Maintenance

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Open a Pull Request**
   - Provide a clear description of changes
   - Reference any related issues
   - Explain the motivation and impact

---

## Development Guidelines

### Adding New Agents

1. **Document the agent** in `agent-matrix.md`:
   ```markdown
   ### `your-agent-name`

   **Plugin:** your-plugin-name
   **subagent_type:** `general-purpose`

   Prompt template:
   ```markdown
   You are a [Role] specializing in [specialty].
   [Analysis focus points]
   [Output format]
   ```
   ```

2. **Add domain detection** in `domain-router.md`:
   - Add keywords
   - Add file patterns
   - Add to routing algorithm

3. **Update agent count** in README.md and SKILL.md

### Creating New Orchestration Patterns

1. **Document in** `orchestration-patterns.md`:
   ```markdown
   ### Pattern SX: Your Pattern Name

   **When to use:** [Description]

   [Diagram/structure]

   Example: [Code example]
   ```

2. **Add to README** if it's a common pattern

### Modifying Synthesis Logic

1. **Update** `synthesis-engine.md` with:
   - New deduplication rules
   - New correlation patterns
   - New conflict resolution rules

2. **Document the rationale** (why this improves synthesis)

### Enhancing Security Protocols

1. **Update** `security-protocols.md`:
   - New auto-inclusion triggers
   - New veto conditions
   - New sanitization rules

2. **Security changes require extra scrutiny**

---

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Assume positive intent
- No harassment or discrimination

---

## Testing

Before submitting changes:

1. **Test basic functionality:**
   ```bash
   /swarm-turbo review test/sample-code
   ```

2. **Test with different domains:**
   - Security audit
   - Multi-language project
   - Infrastructure review

3. **Verify documentation:**
   - Check markdown formatting
   - Verify links work
   - Ensure examples are accurate

---

## Documentation

- Keep documentation up-to-date
- Use clear, concise language
- Include examples where helpful
- Follow existing structure and style

### Documentation Structure

```
├── README.md              # Overview, quick start
├── INSTALL.md             # Installation guide
├── CONTRIBUTING.md        # This file
├── skills/swarm-turbo/
│   ├── SKILL.md                # Core execution protocol
│   ├── agent-matrix.md         # Complete agent catalog
│   ├── domain-router.md        # Routing logic
│   ├── orchestration-patterns.md  # Orchestration modes
│   ├── synthesis-engine.md     # Synthesis logic
│   ├── security-protocols.md   # Security rules
│   └── optimization-guide.md   # Performance tuning
```

---

## Pull Request Process

1. **PR is reviewed** by maintainers
2. **Feedback** may be requested
3. **CI checks** must pass (if applicable)
4. **Approval** from at least one maintainer required
5. **Squash and merge** to main branch

---

## Release Process

Swarm Turbo follows [Semantic Versioning](https://semver.org/):

- **Major (X.0.0):** Breaking changes, major new features
- **Minor (3.X.0):** New features, backward compatible
- **Patch (3.0.X):** Bug fixes, minor improvements

---

## Questions?

- Open an issue with the `question` label
- Join discussions on GitHub Discussions (if enabled)
- Check existing documentation and issues first

---

## Recognition

Contributors will be recognized in:
- README.md (Contributors section)
- CHANGELOG.md (for significant contributions)
- Release notes

---

Thank you for contributing to Swarm Turbo!
