# Tools guide

## What you can do

The quick start is read-only. Sign in for friends, groups and other account information. VRChat permissions determine which details you can see and which actions you can take.

| Area                      | Look up                                                        | With changes enabled                                                                         |
| ------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Friends and people        | Online friends, shared locations, profiles, mutuals and notes  | Send or accept requests, remove friends, send boops and edit notes                           |
| Groups                    | Members, roles, posts, galleries, audit logs and join requests | Join or leave, invite people, manage members and roles, publish posts and organize galleries |
| Worlds and instances      | Active and recent worlds, instance types, regions and vibes    | Rate a world, open or close an instance, link a group event and announce it                  |
| Events                    | Public events, followed events and group calendars             | Follow events or create, edit and delete group events                                        |
| Invites and notifications | Friend requests, invitations, group notices and event updates  | Invite someone to join you, request an invite, reply or dismiss a notice                     |
| Profiles and avatars      | Your status, profile, avatar details and favorites             | Edit your profile, set a status, switch avatars and organize favorites                       |
| Moderation                | Player and avatar settings, reports and group bans             | Mute or block players, submit reports and moderate group members                             |
| Gallery and files         | Account images, prints, file versions and upload status        | Upload a static PNG from an allowed folder or delete a gallery image                         |
| Inventory and stores      | Items, props, subscriptions, purchases and earnings            | Equip items, redeem rewards and edit products or listings                                    |
| Creator events            | Jams, submissions and beta registration                        | Submit or withdraw a jam entry                                                               |

You can also check VRChat’s server time and service status without signing in. With a [local VRCX database](vrcx.md), you can look up recent visits, shared sessions, time together and memos.

## Allow changes

The package allows writes by default. The website and README examples turn them off. To change that setup, edit the VRChat server entry in your MCP client and restart the server.

- For dedicated actions such as sending an invite or editing a group post, set `VRCHAT_MCP_ALLOW_WRITES` to `true`. Leave it set to `false` for read-only use.
- To also enable the generated write and delete tools, set `VRCHAT_MCP_DISABLE_GENERATED_WRITE_TOOLS` to `false`. These tools still require writes to be allowed.
- Use your client’s approval controls to decide which calls to run. You can limit group changes with `groups.allowlist`. Gallery uploads require an absolute path inside `uploads.allowedRoots`. Group permissions are checked separately when attaching an image to a post or event.

Keep the server on your own computer. See [configuration](../README.md#configuration) for more options.

## How to use tools

**Curated tools** handle common tasks. For example, `vrchat_friends_overview` gathers friends by status and location. Use `vrchat_friend_details` for one person. The [catalog](tools.md) lists inputs and returned fields.

**Generated tools** handle additional API operations. To check mutual friends, for example, find `getMutualFriends` with `vrchat_operations`, check its parameters with `vrchat_operation_details`, then pass its `operationId` and parameters to `vrchat_read`.

| Tool            | API methods      |
| --------------- | ---------------- |
| `vrchat_read`   | GET              |
| `vrchat_write`  | POST, PUT, PATCH |
| `vrchat_delete` | DELETE           |

Use `vrchat_operations` with `view: "all"` to see which operations have a curated replacement or are disabled. You can limit the generated tools to specific operation IDs with `generatedReadTools.operationIds` and `generatedWriteTools.operationIds`. Generated writes send JSON. Photo invites, print uploads and other multipart requests need a dedicated client.

**Raw API access** is optional. When enabled, `vrchat_call` accepts a known operation ID and returns the API response. It still respects blocked operations and actions reserved for curated tools.

## Metadata budget

Tool names, tool descriptions, argument names, argument descriptions, and schema structure consume model context. Run `npm run metrics:tool-budget` to report the estimated default tool metadata token budget, category breakdown, initial tool-list cost, full schema cost, repeated argument-description hotspots, blank tool-description coverage, argument-description coverage, and the largest tools by metadata size. CI includes this in `npm run metrics`; keep the budget from drifting upward unless the extra guidance is worth the context cost.

Version 0.1.18 keeps the existing input, output and total token ceilings while allowing 77 tools and 505 top-level arguments. The additional tools cover instance options, discovery, announcements and V2 notifications.

## MCP resources

- `vrchat://friends/changes{?after,limit}` - delta feed for friend updates.
- `vrchat://friends/snapshot{?includeOffline,pageSize,maxPages}` - friends snapshot.

## Swagger UI (mcpo)

- Run `npm run mcpo` to spin up an OpenAPI proxy with Swagger UI.
- This development proxy is separate from the native MCP Streamable HTTP transport (`--transport http`).
- `npm run mcpo` requires `uvx` (from Astral’s `uv`) to be installed.
- Open `http://localhost:8000/docs` to browse and try tool calls.
- For config-based setup (Claude Desktop config + hot reload), see `README.md`.

## References

- [Tool catalog](tools.md) lists the schemas and API operation IDs generated from the server and its pinned specification.
- [Curated tools](curated-tools.md) describes how the dedicated tools are designed and how they handle risk.
