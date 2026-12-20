# Required Code0 development log

Code0 use is worth 15% of the assessment. The following are proposed tasks, not evidence of usage. Install the extension from the provided marketplace URL, open this repository in VS Code and follow its onboarding instructions. Run four or five separate requests, inspect each diff, and record what really happened. You can reject suggestions, and explain why. Do not copy these examples into the final README as if completed.

| Task | Suggested prompt to Code0 | Independently verify |
| --- | --- | --- |
| Architecture | Explain the request lifecycle from IssueForm to MongoDB; identify one maintainability improvement. | Trace the actual source files; verify the route and payload in the Network tab. |
| Validation | Review server/src/domain/issues.js for edge cases and add a useful unit test. | Run `npm test`; test missing/whitespace/oversized/unknown fields. |
| API errors | Review centralized error middleware and integration tests; suggest an additional negative API test. | Run `npm run test:integration` against the test database; confirm the exact HTTP status. |
| React UX | Review IssueForm and IssueTable for keyboard accessibility and network error handling; implement one justified fix. | Test Tab, Escape, validation, error state and mobile layout in the browser. |
| Refactoring/testing | Review UI filter/sort logic and add a regression test for a realistic edge case. | Read the diff; run `npm test` and manually exercise the corresponding filter. |

After each activity record: date, prompt, files inspected or changed, actual suggestion, what you accepted/rejected, command/manual checks and actual outcome. Add 3–5 completed entries to README. Keep screenshots of the Code0 interactions if permitted; redact secrets and private account data. Commit meaningful reviewed changes separately. Never provide credentials or private records to an AI tool.

## Example log format (blank)

- Activity:
- Code0 prompt:
- Suggestion and affected files:
- Accepted/rejected and reason:
- Verification (command, observed output):
- Outcome:
