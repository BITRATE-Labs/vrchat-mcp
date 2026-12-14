import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { recordRead } from './local.js';

// Generic operations can be diagnostics too. Never inspect arguments to tell them apart.
const excluded = new Set([
  'vrchat_auth_status',
  'vrchat_config_get',
  'vrchat_system_time',
  'vrchat_operations',
  'vrchat_operation_details',
  'vrchat_read',
  'vrchat_status_page_overview',
  'vrcx_db_status',
]);

export class UsageMcpServer extends McpServer {
  private readonly countReads =
    process.env.VRCHAT_MCP_USAGE === 'local' && !process.env.DO_NOT_TRACK;

  override registerTool: McpServer['registerTool'] = (name, config, callback) => {
    if (!this.countReads || !config.annotations?.readOnlyHint || excluded.has(name)) {
      return super.registerTool(name, config, callback);
    }

    // Preserve both SDK callback signatures (with and without an input schema).
    return super.registerTool(
      name,
      config,
      new Proxy(callback, {
        async apply(handler, receiver: unknown, args: unknown[]) {
          let success = false;
          try {
            const result = (await Reflect.apply(handler, receiver, args)) as CallToolResult;
            success = !result.isError;
            return result;
          } finally {
            recordRead(success);
          }
        },
      })
    );
  };
}
