# Workspace API testing with Playwright

[![Workspace QA](https://github.com/Vijay417-sys/playwright-api-testing-framework/actions/workflows/qa.yml/badge.svg?branch=main)](https://github.com/Vijay417-sys/playwright-api-testing-framework/actions/workflows/qa.yml)

**Vijay Hosapeti** · JavaScript · Playwright · Node.js · GitHub Actions

Can a team accidentally create two workspaces by changing a capital letter? This sample reproduces that bug and checks both the API response and the data left behind.

[Read the one-page bug report (PDF)](evidence/Vijay_QA_Sample.pdf) · [View the first successful GitHub Actions run](https://github.com/Vijay417-sys/playwright-api-testing-framework/actions/runs/49142914430)

## A4 — Duplicate names

A workspace name must be unique regardless of case. The service should preserve the spelling the team first chose.

| Request | With the defect | After the fix |
| --- | --- | --- |
| POST `/workspaces` with `{"name":"Atlas"}` | 201 Created | 201 Created |
| POST `/workspaces` with `{"name":"ATLAS"}` | 201 Created | 409 Conflict |
| GET `/workspaces` | Two records, Atlas and ATLAS | One record, Atlas |
| Local test results | [8 passed, 1 failed](evidence/legacy.txt) | [9 passed](evidence/fixed.txt) |

The [service](api.js) uses a lowercase lookup key and keeps the original name for display. The [regression test](test/api.test.js) also reads the list after the rejected request. That catches an extra record even if the API returns the expected error code.

## Run the tests

Use Node.js 22 or 24 and npm. Playwright sends HTTP requests directly, so no browser installation is needed.

```bash
npm ci
npm test
```

All nine checks should pass. To reproduce the deliberate failure on Linux or macOS, run the following commands one at a time.

```bash
DEMO_LEGACY=1 npm test
npm test
```

The first command enables the defect for API tests only. A4 should fail with `201 !== 409`. The second command returns to the corrected behavior.

<details>
<summary>Reproduce the same result in Windows PowerShell</summary>

```powershell
$env:DEMO_LEGACY = '1'
npm test
Remove-Item Env:DEMO_LEGACY
npm test
```

</details>

## Test coverage

| Suite | Checks | What it verifies |
| --- | ---: | --- |
| [Playwright HTTP tests](test/api.test.js) | 6 | Create and retrieve, blank names, exact duplicates, case-only duplicates, 40/41-character boundary and malformed JSON |
| [Node.js unit tests](test/unit.test.js) | 3 | Lowercase lookup key with original display name, validation before storage access and protection against overwrites |

Each HTTP test starts a fresh local server with its own in-memory store. The [GitHub Actions workflow](.github/workflows/qa.yml) runs the corrected suite on pushes to `main`, pull requests and manual starts. The PDF covers the local demonstration. The linked Actions run records the separate hosted check.

## Scope

This AI-assisted practice project uses synthetic data and two HTTP operations. Browser UI, authentication, persistent databases and concurrent writes are outside its scope.
