import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  StatusPageOverviewInputSchema,
  StatusPageOverviewOutputSchema,
} from '../../models/statusPage.js';
import { getStatusPageOverview } from '../../services/statusPage/index.js';
import { readOnlyToolAnnotations } from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { toolResult, withToolErrors } from '../../utils/toolResponses.js';

export function registerCuratedStatusPageTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.status.page.overview'),
    {
      description: 'Check service health, metrics, recent incidents and maintenance.',
      inputSchema: StatusPageOverviewInputSchema,
      outputSchema: StatusPageOverviewOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) =>
      toolResult(await getStatusPageOverview(StatusPageOverviewInputSchema.parse(args ?? {})))
    )
  );
}
