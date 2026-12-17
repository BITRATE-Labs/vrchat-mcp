import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  StatusGetOutputSchema,
  StatusSetInputSchema,
  StatusSetOutputSchema,
} from '../../models/status.js';
import { getCurrentStatus, updateStatus } from '../../services/status/index.js';
import { readOnlyToolAnnotations, writeToolAnnotations } from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { toolResult, withToolErrors } from '../../utils/toolResponses.js';

export function registerCuratedStatusTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.status.get'),
    {
      description: 'Get your current status + description.',
      inputSchema: z.strictObject({}).default({}),
      outputSchema: StatusGetOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async () => toolResult(await getCurrentStatus()))
  );

  server.registerTool(
    toolName('vrchat.status.set'),
    {
      description: 'Set status and message. Use a status or matching color.',
      inputSchema: StatusSetInputSchema,
      outputSchema: StatusSetOutputSchema,
      annotations: writeToolAnnotations,
    },
    withToolErrors(async (args) => toolResult(await updateStatus(StatusSetInputSchema.parse(args))))
  );
}
