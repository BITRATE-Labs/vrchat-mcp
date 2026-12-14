# Contributing to VRChat MCP

For setup problems, start with [troubleshooting](README.md#troubleshooting). Report [security issues privately](SECURITY.md). Use synthetic test data and redact logs, screenshots and tool results before sharing them.

## Run the checks

Use Node.js 24.15.0 or newer. See the [native dependency notes](README.md#troubleshooting) if installation fails.

```bash
git clone https://github.com/BITRATE-Labs/vrchat-mcp.git
cd vrchat-mcp
npm ci
npm run check
npm run build
```

`npm run check` runs ESLint, TypeScript and Vitest. Run a single test file with `npm test -- test/tools/auth.test.ts`. The mock tests work without an account. Live tests and [model evaluations](docs/evals.md) use separate, local fixtures.

## Test a change

- Use `npm run dev` for the stdio server or `npm start` for the build. Reserve stdout for MCP messages and log to stderr.
- Use `npm run mcp:list-tools` to check registration. The local harness defaults to file storage. For authenticated testing, `npm run mcp:login` keeps the process alive during sign-in, and `npm run mcp:status` checks the session. Set `VRCHAT_MCP_ALLOW_WRITES=false` for read-only testing.
- Keep modules focused, generally under 400 lines. Include a regression test for a bug or a representative success and failure case for a new tool.

## Update a tool

Read the [tools guide](docs/tools-guide.md) and [known API differences](docs/spec-drift.md). Schema generation uses the bundled `src/generated/vrchat-openapi.json`. The community spec can differ from live responses. Record newly confirmed differences and keep schema fixes in `scripts/postprocess-schemas.ts`.

Run `npm run generate:schemas` for API schema changes, `npm run generate:test-schemas` for fixture spec changes and `npm run generate:tools-docs` for catalog changes. Review the generated diff for changed operations or permissions.

In the pull request, explain the user-visible change and list the checks you ran. Distinguish mock results from live checks. For packaging changes, see the [release checklist](docs/public-launch-plan.md).
