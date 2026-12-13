# Workspace API • QA portfolio demonstration

A small, AI-assisted JavaScript exercise with synthetic data. It demonstrates how to reproduce a failure and confirm a fix. No client systems or private data are involved.

## Run locally

With Node.js 22 or 24 and npm, open this folder in a terminal.

```sh
npm install
npm test
DEMO_LEGACY=1 npm test
```

The last command uses Linux or macOS shell syntax. It deliberately activates the original defect for the API tests only and should exit with one failure, A4. Run plain `npm test` again to check the corrected version. For Windows PowerShell use `$env:DEMO_LEGACY='1'`, then `npm test`, then `Remove-Item Env:DEMO_LEGACY`. No browser download is needed for Playwright's HTTP client.

## What to explain

- The sample contract allows names of 1–40 characters after trimming. Names must be unique ignoring letter case. The first spelling is preserved for display.
- Each API test starts a fresh in-memory server on a random loopback port. Six Playwright HTTP cases exercise the running server. Three Node unit tests check the service directly with controlled dependencies.
- Read A4 in test/api.test.js. Two POST requests send Atlas and ATLAS. A GET checks the stored rows. Returning the right status alone cannot prove there was no extra write.
- In api.js, legacy mode uses the display name as the lookup key. The fix lowercases the key while preserving display case. In a real database, also enforce uniqueness in storage and test simultaneous writes.
- Compare the local run summaries in evidence/. These are excerpts. Times vary.

## Pull requests

The included GitHub Actions example runs npm test. With the owner's approval, upload the files including .github/workflows/qa.yml to a test repository, run the workflow and verify the status check on a pull request. Require the workspace-tests check through the repository's branch rules if the owner wants merging to depend on it. A workflow file alone does not enforce a merge block.

This example has only GET and POST. It has no persistent database, user accounts, UI or production configuration. Only the local Node and Playwright tests were run. The hosted CI workflow was not executed.
