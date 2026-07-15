# Layout Prompt Options

Choose one:

1. **Single master prompt:** use `MASTER_BUILD_PROMPT.md` when one capable repository agent will plan and execute the work over multiple turns. It is comprehensive, but the agent must still stop at verification gates.
2. **Milestone package (recommended):** use `MILESTONE_PROMPTS.md` one prompt at a time. Review evidence after every milestone before continuing.

Both options use `PRODUCT.md` and `DESIGN.md` as source context. Do not run both approaches concurrently against the same branch.

For Codex, Claude Code, or Cursor:

- Open the repository root.
- Give the agent the chosen prompt.
- Allow project-local installs, Docker, tests, and browser automation.
- Provide credentials only through ignored local environment files when a milestone explicitly requires them.
- Review the agent’s evidence and commit before starting the next milestone.
