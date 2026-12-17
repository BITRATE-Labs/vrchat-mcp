import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { vrcxOptions } from './options.js';
import {
  VrcxRecentInstanceSessionsInputSchema,
  VrcxRecentInstanceSessionsOutputSchema,
  VrcxRecentWorldVisitsInputSchema,
  VrcxRecentWorldVisitsOutputSchema,
} from '../../../models/vrcx.js';
import {
  listRecentInstanceSessionsForActiveUser,
  listRecentWorldVisits,
} from '../../../services/vrcx/index.js';
import { readOnlyToolAnnotations } from '../../../utils/toolAnnotations.js';
import { toolName } from '../../../utils/toolNames.js';
import { toolError, toolResult, withToolErrors } from '../../../utils/toolResponses.js';

function recentWindow(result: { from: string; limit: number; total: number; truncated: boolean }) {
  const { from, limit, total, truncated } = result;
  return { from, limit, total, truncated };
}

export function registerVrcxGamelogTools(server: McpServer): void {
  server.registerTool(
    toolName('vrcx.gamelog.world_visits.recent'),
    {
      description: 'List recent world visits from VRCX.',
      inputSchema: VrcxRecentWorldVisitsInputSchema,
      outputSchema: VrcxRecentWorldVisitsOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = VrcxRecentWorldVisitsInputSchema.parse(args ?? {});
      const result = await listRecentWorldVisits({
        ...vrcxOptions(),
        ...input,
      });
      if (!result.ok) return toolError(result.reason, result);
      return toolResult({
        ...recentWindow(result),
        visits: result.visits,
      });
    })
  );

  server.registerTool(
    toolName('vrcx.instances.recent'),
    {
      description: 'List recent VRCX sessions from OnPlayerLeft entries.',
      inputSchema: VrcxRecentInstanceSessionsInputSchema,
      outputSchema: VrcxRecentInstanceSessionsOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = VrcxRecentInstanceSessionsInputSchema.parse(args ?? {});
      const result = await listRecentInstanceSessionsForActiveUser({
        ...vrcxOptions(),
        ...input,
      });
      if (!result.ok) return toolError(result.reason, result);
      return toolResult({
        ...recentWindow(result),
        activeUserId: result.activeUserId,
        sessions: result.sessions,
      });
    })
  );
}
