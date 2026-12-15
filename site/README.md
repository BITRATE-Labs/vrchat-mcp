# VRChat MCP website

Run `node site/build.mjs` in the repository root and open `site/dist/index.html`. The build needs only Node.js. It reads the package version and Node.js requirement from [package.json](../package.json). Dark mode is the default. The theme button saves your selection in this browser when local storage is available.

## Browse capabilities

The Tools link jumps to native accordion sections. [Topics](topics.mjs) pairs each action with its dedicated tools or API operation IDs. The build looks up the corresponding API tool in the [generated catalog](../docs/tools.md). Keep actions that need VRChat writes in the `write` list. Both the accordion and **Show tool names** work without JavaScript.

## Connect an agent

The landing page copies [the setup request](agent.txt). The agent reads `/llms.txt` for links to static client examples. Each example has macOS/Linux and Windows snippets. The [manual setup](../README.md#quick-start) stays on GitHub.

```mermaid
flowchart LR
  Home[Landing page] --> Copy[Copy Agent Instructions]
  Home --> Tools[What you can do]
  Tools --> Topic[Open a topic]
  Topic --> Names[Show tool names]
  Tools --> Reference[How the MCP tools work]
  Home --> View[View instructions]
  View --> Copy
  Copy --> Paste[Paste into agent]
  Paste --> Index[Agent reads /llms.txt]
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
2. Test copying, viewing and pasting the instructions on mobile and desktop. If clipboard access is blocked, the page selects the text for manual copying. With JavaScript disabled, use the link to `agent.txt`.
3. After publication, have an agent configure a client from the matching example and call `vrchat_system_time` without signing in. Confirm the UTC time in `data`.

## Publish on GitHub Pages

1. For the first deployment, [configure Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) to use GitHub Actions and restrict the `github-pages` environment to `main`. [Verify the domain and add it in Pages settings](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) before pointing the `vrchatmcp.basicbit.net` DNS CNAME at `bitrate-labs.github.io`. Enable HTTPS once the certificate is ready.
2. After merging and confirming that the package version on `main` is available on npm, run [Publish website](../.github/workflows/pages.yml) from `main` in GitHub Actions. The workflow publishes only `site/dist`. A merge alone leaves the live site unchanged.
3. Visit [vrchatmcp.basicbit.net](https://vrchatmcp.basicbit.net/) over HTTPS and verify the version in the copied instructions. Fetch `/llms.txt` and one linked client file, then repeat the signed-out check.
