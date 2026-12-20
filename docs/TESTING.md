# Verification checklist

## Evidence at scaffold creation

- 17 pure JavaScript unit tests: run using `npm test` (12 backend rules and 5 frontend utilities).
- JavaScript/JSX syntax checks: performed using Node and TypeScript transpile diagnostics.
- Full dependency installation could not run in the authoring environment because the npm registry was unreachable. The React production build, Express runtime, MongoDB integration and browser workflows have **not** been verified. No package lock is supplied yet; `npm install` generates one. Commit it after successful installation.
- GitHub Actions configuration is included but not yet executed.

## Local verification

| Test | Expected outcome | Result (fill in after running) |
| --- | --- | --- |
| `npm install` | Dependencies install, lockfile created | Pending |
| `npm test` | All 17 tests pass | Pending local rerun |
| `npm run build` | Vite build succeeds | Pending |
| `npm run test:integration` | CRUD, database persistence, health and validation assertions pass | Pending |
| Seed and start | Seven demo issues, API and web start | Pending |
| Empty title/short description | Field errors and no record created | Pending |
| Create valid issue | New issue and dashboard count update | Pending |
| Edit title and assignee | Values change; refresh retains changes | Pending |
| Resolve then reopen | Resolution date set then cleared; counts update | Pending |
| Search and combine filters | Only matching records displayed | Pending |
| Active critical card | Resolved critical issues excluded | Pending |
| Delete cancel / confirm | Cancel preserves; confirm removes | Pending |
| Stop API, click refresh | Clear failure state and retry | Pending |
| Narrow browser viewport | Layout reflows; table scrolls horizontally | Pending |
| Keyboard modal navigation | Focus remains in dialog; Escape cancels | Pending |

For database tests, set `TEST_MONGODB_URI` to a disposable database ending in `_test`. The integration suite deletes only records it creates. It is not a replacement for manual browser verification.
