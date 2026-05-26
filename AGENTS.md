# PLAYProject

Playwright test project. Page Object Model (POM) is mandatory.

## Conventions

- Page objects: `pages/<PageName>.ts` — one class per page/screen
- Tests: `tests/` matching source structure, calling page object methods (never raw selectors)
- Selectors prefer `data-testid` attributes

## Test workflow agents

Invoke via `@agent-name`:

| Agent | Role | Edit |
|---|---|---|
| `@test-planner` | Browse site, produce structured test plan | deny |
| `@test-generator` | Write Playwright scripts + page objects from plan | allow |
| `@test-executor` | Run tests, report pass/fail/skip | deny |
| `@test-healer` | Diagnose broken locators, fix selectors, re-run | allow |

## Commands

- `npx playwright test` — headless run (no `playwright.config.*` exists yet)
- `npx playwright test --headed` — visible browser
- `npx playwright test --ui` — interactive UI
- `npx playwright test --grep "pattern"` — filter by name
- `npx playwright test tests/foo.spec.ts` — single file

## Config

- `opencode.jsonc` — MCP servers: GitHub, Excel, Playwright, Selenium
- `package.json`: only `@playwright/test` ^1.60.0; `npm test` is a placeholder (no lint/typecheck/build tooling)
- `.opencode/agents/` — the four agents above