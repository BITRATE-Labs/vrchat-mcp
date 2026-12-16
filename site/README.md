# VRChat MCP website

Run `npm ci` in the repository root, then `node site/build.mjs` and open `site/dist/index.html`. The build reads the package version and Node.js requirement from [package.json](../package.json). Dark mode is the default. The theme button saves your selection in this browser when local storage is available.

## Browse capabilities

The Tools link jumps to native accordions. Open a category to see each action, its tool name and, when applicable, the operation ID. Groups, Users and Economy have subheadings based on API resource paths. Actions that span several sections or have no matching path stay at the top. This works without JavaScript.

[The build](catalog.mjs) collects tool names and descriptions from `registerAllTools` with the same settings used in the setup examples. It reads available operations, routers and replacements from `listGeneratedOperations`. It runs offline without starting the server, invoking handlers or using local MCP settings.

[Categories](topics.mjs) use the first tag and display name from the bundled API definition. A dedicated tool inherits the category of the operations it replaces. When there is no unique match, the tool family must match a tag or an explicit alias. Local VRCX tools have no API tag and appear together under VRCX history. Unknown categories and broken mappings fail the build. Add or edit actions in the server definitions only.

## Connect an agent

The [setup request](agent.txt) generates two versions. **Copy Agent Instructions** uses the package’s default tools. **Copy read-only version** blocks VRChat writes and hides the generated write and delete tools. Both keep cookies in memory, turn off live updates and stop after a signed-out time check.

Each version has its own `agent.txt`, `llms.txt` and client examples. The standard files are at the site root and the read-only files are under `read-only/`. Each example covers macOS/Linux and Windows. The build includes the same environment settings in the copied request so an agent without web access can still configure the server.

```mermaid
flowchart LR
  Home[Landing page] --> Copy[Copy Agent Instructions]
  Home --> Limited[Copy read-only version]
  Home --> Tools[What you can do]
  Home --> Footer[Footer] --> Privacy[Read the privacy notes]
  Tools --> Topic[Open a category]
  Topic --> Actions[Scan related actions and tool names]
  Tools --> Reference[How the MCP tools work]
  Home --> View[View instructions]
  View --> Copy
  View --> Limited
  Copy --> Paste[Paste into agent]
  Limited --> Paste
  Paste --> Index[Agent reads the matching setup index]
  Index --> Example[Client and OS example]
  Example --> Connect[Connect locally]
  GitHub[GitHub or npm] --> Manual[Manual setup]
  Manual --> Connect
  Connect --> Check[Check VRChat time]
  Check --> Done[Ready for public queries]
  Check -->|Account tasks| Login[Local sign-in]
  Login --> Task[Resume task]
```

## Check a preview

1. Run `node --test site/build.test.mjs` after building. It checks the landing page, coverage of the tool catalog, client links and both operating system variants.
2. Check both copy buttons and switch versions in the preview on mobile and desktop. If clipboard access is blocked, the page selects the matching text for manual copying. With JavaScript disabled, both versions link directly to their text files.
3. After publication, have an agent configure a client from the matching example and call `vrchat_system_time` without signing in. Confirm the UTC time in `data`.

## Publish on GitHub Pages

CI and Pages run the [same website checks](../.github/actions/build-site/action.yml) with install scripts disabled. The website job builds and packs the current commit independently. Pages installs the exact version named in the setup instructions from npm. Each package gets its own production dependencies outside the checkout.

The Pages verification job discards its files. Once it passes, a fresh runner checks out the same commit, installs the locked dependencies, builds the website and tests it again. Only this second job uploads the files for deployment.

The checks verify that both setups keep cookies in memory, disable live updates and apply the expected write settings. The comparison covers the directory, descriptions, categories, tool names, routes, counts and registered read-only hints. The site credits the community specification under “How the MCP tools work” and includes its license. The build checks both against the package. Changes to unused API notes have no effect.

1. [Configure Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) to use GitHub Actions and restrict the `github-pages` environment to `main`.
2. After merging and confirming that the package version on `main` is available on npm, run [Publish website](../.github/workflows/pages.yml) from `main` in GitHub Actions. Before uploading `site/dist`, the workflow compares the catalog with the actual npm package named in the setup instructions. A mismatch stops publication. The tool guide and schema links use the same release tag. A merge alone leaves the live site unchanged.
3. Visit [the live site](https://bitrate-labs.github.io/vrchat-mcp/) and verify both copied versions. Fetch each setup index and a linked client file, then repeat the signed-out check. If the public address changes, update `home` in the build and its tests.
