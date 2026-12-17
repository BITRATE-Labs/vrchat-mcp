import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  NotificationsRecentInputSchema,
  NotificationsRecentOutputSchema,
  NotificationsV2InputSchema,
  NotificationsV2OutputSchema,
} from '../../models/notifications.js';
import {
  listNotificationsV2,
  listRecentNotifications,
} from '../../services/notifications/index.js';
import { readOnlyToolAnnotations } from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { toolResult, withToolErrors } from '../../utils/toolResponses.js';

export function registerCuratedNotificationTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.notifications.recent'),
    {
      description: 'List friend requests, invites and messages.',
      inputSchema: NotificationsRecentInputSchema,
      outputSchema: NotificationsRecentOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const result = await listRecentNotifications(args ?? {});
      return toolResult({
        pageSize: result.pageSize,
        maxPages: result.maxPages,
        totalNotifications: result.notifications.length,
        truncated: result.truncated,
        stale: result.stale,
        page: result.page,
        notifications: result.notifications,
      });
    })
  );
  server.registerTool(
    toolName('vrchat.notifications.v2'),
    {
      description: 'Filter one page of group, event and other V2 notices.',
      inputSchema: NotificationsV2InputSchema,
      outputSchema: NotificationsV2OutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => toolResult(await listNotificationsV2(args)))
  );
}
