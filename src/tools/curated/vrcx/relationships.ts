import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { vrcxOptions } from './options.js';
import {
  VrcxUserRelationshipSessionsInputSchema,
  VrcxUserRelationshipSessionsOutputSchema,
  VrcxUserRelationshipSummaryInputSchema,
  VrcxUserRelationshipSummaryOutputSchema,
} from '../../../models/vrcx.js';
import {
  getUserRelationshipSummary,
  listUserRelationshipSessions,
} from '../../../services/vrcx/index.js';
import { readOnlyToolAnnotations } from '../../../utils/toolAnnotations.js';
import { toolName } from '../../../utils/toolNames.js';
import { toolError, toolResult, withToolErrors } from '../../../utils/toolResponses.js';

export function registerVrcxRelationshipTools(server: McpServer): void {
  server.registerTool(
    toolName('vrcx.user.relationship.summary'),
    {
      description: 'Summarize VRCX time together, joins and last seen.',
      inputSchema: VrcxUserRelationshipSummaryInputSchema,
      outputSchema: VrcxUserRelationshipSummaryOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = VrcxUserRelationshipSummaryInputSchema.parse(args ?? {});
      const result = await getUserRelationshipSummary({
        ...vrcxOptions(),
        userId: input.userId,
        displayName: input.displayName,
      });
      if (!result.ok) return toolError(result.reason, result);
      return toolResult({
        query: result.query,
        resolvedBy: result.resolvedBy,
        resolvedUserId: result.resolvedUserId,
        displayName: result.displayName,
        lastSeen: result.lastSeen,
        joinCount: result.joinCount,
        timeSpentMs: result.timeSpentMs,
        timeSpentHours: result.timeSpentHours,
        hasData: result.hasData,
      });
    })
  );

  server.registerTool(
    toolName('vrcx.user.relationship.sessions'),
    {
      description: 'List recent VRCX sessions shared with a user.',
      inputSchema: VrcxUserRelationshipSessionsInputSchema,
      outputSchema: VrcxUserRelationshipSessionsOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = VrcxUserRelationshipSessionsInputSchema.parse(args ?? {});
      const result = await listUserRelationshipSessions({
        ...vrcxOptions(),
        userId: input.userId,
        displayName: input.displayName,
        limit: input.limit,
      });
      if (!result.ok) return toolError(result.reason, result);
      return toolResult({
        query: result.query,
        resolvedBy: result.resolvedBy,
        resolvedUserId: result.resolvedUserId,
        total: result.total,
        limit: result.limit,
        truncated: result.truncated,
        sessions: result.sessions,
      });
    })
  );
}
