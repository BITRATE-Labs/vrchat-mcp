# VRChat MCP website

Run `node site/build.mjs` from the repository root and open `site/dist/index.html`. The build uses Node.js alone. It copies the project logo and pins the setup commands to the version in [package.json](../package.json). Rebuild after changing the site or bumping the version.

## Check a preview

1. Switch between clients and operating systems on a narrow screen and a desktop. Copy each configuration and check the file name, package version and read-only settings. If clipboard access is blocked, the page should select the text for manual copying.
2. After the package is available on npm, merge one configuration into a local client. Start it without signing in and call `vrchat_system_time` with no arguments. Expect a timestamp.

## Publish on GitHub Pages

1. For the first deployment, [configure Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) to use GitHub Actions and restrict the `github-pages` environment to `main`. [Verify the domain and add it in Pages settings](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) before pointing the `vrchatmcp.basicbit.net` DNS CNAME at `bitrate-labs.github.io`. Enable HTTPS once the certificate is ready.
2. After merging and confirming that the package version on `main` is available on npm, run [Publish website](../.github/workflows/pages.yml) from `main` in GitHub Actions. The workflow publishes only `site/dist`. A merge alone leaves the live site unchanged.
3. Visit [vrchatmcp.basicbit.net](https://vrchatmcp.basicbit.net/) over HTTPS and check that the copied command uses the published version. Repeat the signed-out check above.
