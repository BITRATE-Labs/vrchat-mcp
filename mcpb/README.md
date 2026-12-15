# Build a desktop bundle

From the repository root, use Node.js 24.15 or newer and run

```bash
npm ci
npm run mcpb:build
```

The output is `mcpb/vrchat-mcp-<version>-<platform>-<arch>.mcpb`. Build on the operating system and CPU architecture of the target machine. The bundle includes compiled JavaScript, a reviewed copy of the community OpenAPI specification, and production dependencies, including native code for `better-sqlite3` and `keytar`.

The builder starts the staged server over stdio with in-memory cookies, checks the version and signed-out status, and reads the tool list for the manifest. Local server settings and credentials stay out of that check. It opens an in-memory SQLite database and loads the keychain module without reading credentials. The archive includes only the native binaries loaded on the build machine.

To check your own build with the [official MCPB CLI](https://github.com/anthropics/mcpb), replace the filename and extract into a fresh directory outside the checkout. This keeps the server from finding missing dependencies in the repository's `node_modules`.

```bash
npx --yes @anthropic-ai/mcpb@2.1.2 unpack "path/to/bundle.mcpb" ../vrchat-mcp-check
npx --yes @anthropic-ai/mcpb@2.1.2 validate ../vrchat-mcp-check/manifest.json
node scripts/build-mcpb.ts --verify ../vrchat-mcp-check
```

The last command loads the extracted native modules and starts the extracted server. It checks the tool list against the manifest and scans files for paths to your home directory, checkout, and extraction directory. Add `--time` to make a signed-out VRChat time request with writes disabled.

Before distributing a bundle, install it in the target desktop client. In a fresh session, check that `vrchat_auth_status` reports `loggedIn: false`, then call `vrchat_system_time` to test a public API read. Verify sign-in in the local browser separately. The build check does not exercise a desktop client or a VRChat account.
