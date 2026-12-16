# VRChat MCP website

Run `node site/build.mjs` in the repository root and open `site/dist/index.html`. The build needs only Node.js. It reads the package version and Node.js requirement from [package.json](../package.json). Dark mode is the default. The theme button saves your selection in this browser when local storage is available.

## Browse capabilities

The Tools link jumps to native accordions. Open a category to see each action followed by its tool names and API operation IDs. This works without JavaScript. [Topics](topics.mjs) keeps actions that change VRChat data in the `write` list so tests can check them against the [generated catalog](../docs/tools.md). The page combines both lists.

## Connect an agent

The [setup request](agent.txt) generates two versions. **Copy Agent Instructions** uses the package’s default tools. **Copy read-only version** blocks VRChat writes and hides the generated write and delete tools. Both keep cookies in memory, turn off live updates and stop after a signed-out time check.

Each version has its own `agent.txt`, `llms.txt` and client examples. The standard files are at the site root and the read-only files are under `read-only/`. Each example covers macOS/Linux and Windows.

```mermaid
flowchart LR
  Home[Landing page] --> Copy[Copy Agent Instructions]
  Home --> Limited[Copy read-only version]
  Home --> Tools[What you can do]
  Tools --> Topic[Open a topic for actions and tool names]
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

1. For the first deployment, [configure Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) to use GitHub Actions and restrict the `github-pages` environment to `main`. [Verify the domain and add it in Pages settings](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) before pointing the `vrchatmcp.basicbit.net` DNS CNAME at `bitrate-labs.github.io`. Enable HTTPS once the certificate is ready.
2. After merging and confirming that the package version on `main` is available on npm, run [Publish website](../.github/workflows/pages.yml) from `main` in GitHub Actions. The workflow publishes only `site/dist`. A merge alone leaves the live site unchanged.
3. Visit [the live site](https://bitrate-labs.github.io/vrchat-mcp/) and verify both copied versions. Fetch each setup index and a linked client file, then repeat the signed-out check. If the public address changes, update `home` in the build and its tests.
