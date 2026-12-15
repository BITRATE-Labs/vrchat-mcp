# Local usage counts

Counting is off by default. If you want to see how often you use VRChat MCP, set
`VRCHAT_MCP_USAGE=local` in your MCP server's environment and restart the server.
Any nonempty `DO_NOT_TRACK` value disables counting. No MCP tool can change these settings.

## Inspect or clear your counts

Run these commands in a terminal under the same operating system account as the server.
They work without logging in to VRChat.

| Command                              | Effect                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------- |
| `vrchat-mcp usage show`              | Print the weekly totals as JSON. An empty list means there are no counts. |
| `vrchat-mcp usage show > usage.json` | Save that same report to a file you can inspect before sharing.           |
| `vrchat-mcp usage reset`             | Delete the local database. Copies you exported are yours to delete.       |

If you run the package through npx, use `npx @basicbit/vrchat-mcp usage show` and the same
prefix for reset. VRChat MCP never uploads the report. You decide whether to share a copy.

To stop counting, remove `VRCHAT_MCP_USAGE` and restart the server. To erase the existing counts
too, stop the server and run `vrchat-mcp usage reset` before restarting.

## What the report contains

Each row covers one week, including the current week if you've used a qualifying tool.

| Field        | Meaning                                                   |
| ------------ | --------------------------------------------------------- |
| `week`       | Monday's date in UTC.                                     |
| `version`    | The last package version that recorded a read that week.  |
| `activeDays` | Number of UTC days with at least one successful read.     |
| `reads`      | Successful calls to curated read tools.                   |
| `failures`   | Calls to those tools that returned an error or threw one. |

Startup, discovery, login, system time, configuration, service health, VRCX database checks,
generic API calls, writes and background refreshes do not count. The SDK rejects invalid input
before counting starts. Internal retries count once. A client that repeats a tool call can add
another read, but the day still counts once.

The server keeps the last eight weeks with activity in `~/.vrchat-mcp/usage.sqlite`.
Processes that share a home directory share these counts. The database keeps a flag for each
successful day to avoid counting it twice. Only the number of active days appears in the report.
No tool names, inputs, outputs, prompts, error messages, account details, installation IDs or
call timestamps are saved. If the database is busy or unavailable, a call may go uncounted.

These counts describe activity in one home directory. They cannot determine the number of
people using VRChat MCP.
