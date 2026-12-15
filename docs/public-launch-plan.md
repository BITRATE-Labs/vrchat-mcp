# Release checklist

A new release should install from npm, appear under the same version in the MCP Registry and answer a first query without a VRChat account.

## Before publishing

1. Check that `package.json`, the lockfile, `server.json` and the intended `v<version>` tag agree. Review the changelog, the [install examples](../README.md#quick-start) and changes to defaults or permissions.
2. Run `npm ci` and `npm run release:verify`. The latter verifies the pinned API, runs checks, builds the server and exercises the packed artifact against a local fixture.
3. Test a packed install from a clean directory outside the checkout. Use the README settings. Confirm `vrchat_auth_status` reports `loggedIn: false`, `vrchat_system_time` returns a timestamp and the tool list omits `vrchat_write` and `vrchat_delete`. Record the OS, Node version and client used.
4. Check that the repository description, homepage and discovery links use the current project owner. Keep the [distribution notes](distribution.md) up to date.

## After publishing

Publishing a GitHub release starts the [release workflow](../.github/workflows/publish-npm.yml). It checks the tag, verifies the package, publishes to npm if the version is missing, then validates and publishes the MCP Registry entry.

- Verify the release tag, `npm view @basicbit/vrchat-mcp version` and the [registry version and package](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.BITRATE-Labs%2Fvrchat-mcp/versions/latest) independently. If the workflow stopped after npm publication, inspect the failed step before retrying the same release tag.
- Repeat the signed-out test using the published package. Keep account-specific live checks separate and private. Record any client or platform that still needs testing.
- Track repeated setup failures in [issues](https://github.com/BITRATE-Labs/vrchat-mcp/issues) and add confirmed fixes to [troubleshooting](../README.md#troubleshooting).

## Adoption

Run `npm run metrics:adoption` for the last 7, 30 and 90 complete UTC days and their previous periods. Add `-- --github` to include traffic using a GitHub CLI account with repository traffic access. Alternatively, use `-- --github traffic.json` with an object containing the two unmodified GitHub traffic responses under `views` and `clones`.

The manual command updates `.cache/adoption.json` on this machine. Repeated dates replace earlier rows. GitHub's unique counts are saved separately for each reporting window. Run it weekly to retain the rolling traffic history. It never reads a user's local usage database.

Compare npm downloads and [GitHub traffic](https://github.com/BITRATE-Labs/vrchat-mcp/graphs/traffic) over equal periods. Mark release days. Updates, automation and cache reuse make these counts unsuitable for estimating active users. [Optional local usage reports](usage.md) cover only installations whose owners choose to share them.
