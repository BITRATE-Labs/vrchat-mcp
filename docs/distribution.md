# Where to find VRChat MCP

Use the [README setup](../README.md#quick-start) in install instructions. The npm package name stayed the same when the project moved from BASIC-BIT to BITRATE-Labs on November 3, 2026.

| Source                                                                                                                       | Identifier                          |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| [Repository](https://github.com/BITRATE-Labs/vrchat-mcp) and [releases](https://github.com/BITRATE-Labs/vrchat-mcp/releases) | `BITRATE-Labs/vrchat-mcp`           |
| [npm](https://www.npmjs.com/package/@basicbit/vrchat-mcp)                                                                    | `@basicbit/vrchat-mcp`              |
| [MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.BITRATE-Labs%2Fvrchat-mcp/versions/latest)    | `io.github.BITRATE-Labs/vrchat-mcp` |

## Listing checks

On December 14, 2026, GitHub Releases, npm and the BITRATE-Labs registry entry agreed on [0.1.17](https://github.com/BITRATE-Labs/vrchat-mcp/releases/tag/v0.1.17). Check the links above for the current release.

- The [legacy registry entry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.BASIC-BIT%2Fvrchat-mcp/versions/latest) still marked `0.1.15` active. Request deprecation with a pointer to the BITRATE-Labs entry and verify both records. Leave old npm versions available.
- [Glama](https://glama.ai/mcp/servers/BITRATE-Labs/vrchat-mcp) lists the current owner. [TensorBlock's Gaming submission](https://github.com/TensorBlock/awesome-mcp-servers/pull/562) merged on May 26, 2026.
- [MCP.so](https://mcp.so/server/vrchat-mcp/BASIC-BIT) was submitted under the old owner. Check its repository and logo links before requesting an update.
- [mcpservers.org](https://mcpservers.org/submit) received a submission on May 19, 2026. Publication there and on [PulseMCP](https://www.pulsemcp.com/servers) remains unverified.

## Local distribution

List the local stdio package. Keep personal VRChat sessions off public MCP endpoints. The authenticated HTTP listener is for clients on the same machine.

[Local MCPB builds](../mcpb/README.md) include native dependencies. The 0.1.17 GitHub release had no downloadable bundle. Before offering a bundle through a directory such as Smithery, verify installation and the signed-out time query for each advertised OS, CPU and Node.js version.

For the release workflow and verification steps, see the [release checklist](public-launch-plan.md).
