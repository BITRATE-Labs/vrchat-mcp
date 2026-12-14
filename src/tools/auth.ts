import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { authManager } from '../auth/index.js';
import { cacheManager } from '../services/cache.js';
import { AuthStatusSchema } from '../schemas/auth.js';
import { readOnlyToolAnnotations, writeToolAnnotations } from '../utils/toolAnnotations.js';
import { toolName } from '../utils/toolNames.js';

export function registerAuthTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.auth.begin'),
    {
      description: 'Open the local login page. Enter credentials and codes only in the browser.',
      inputSchema: z.strictObject({}).default({}),
      outputSchema: z.object({ url: z.string() }),
      annotations: writeToolAnnotations,
    },
    async () => {
      const { url } = await authManager.startLoginServer();
      return {
        content: [{ type: 'text', text: `Open in browser: ${url}` }],
        structuredContent: { url },
      };
    }
  );

  server.registerTool(
    toolName('vrchat.auth.status'),
    {
      description: 'Check local session status, including any pending browser verification.',
      inputSchema: z.strictObject({}).default({}),
      outputSchema: AuthStatusSchema,
      annotations: readOnlyToolAnnotations,
    },
    () => {
      const status = authManager.getStatus();
      let text = status.loggedIn ? 'logged-in' : 'logged-out';
      if (status.pendingTwoFactor) {
        const code = status.pendingTwoFactor === 'totp' ? 'authenticator code' : 'email code';
        text = `Enter the ${code} in the login page. Keep this MCP server running.`;
      }
      return {
        content: [{ type: 'text', text }],
        structuredContent: status,
      };
    }
  );

  server.registerTool(
    toolName('vrchat.auth.logout'),
    {
      description: 'Logout and clear session.',
      inputSchema: z.strictObject({}).default({}),
      outputSchema: AuthStatusSchema,
      annotations: writeToolAnnotations,
    },
    async () => {
      await authManager.logout();
      cacheManager.invalidateAll();
      const status = authManager.getStatus();
      return {
        content: [{ type: 'text', text: 'logged-out' }],
        structuredContent: status,
      };
    }
  );
}
