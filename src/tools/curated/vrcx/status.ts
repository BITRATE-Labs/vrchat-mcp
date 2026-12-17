import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { vrcxOptions } from './options.js';
import { VrcxStatusInputSchema, VrcxStatusOutputSchema } from '../../../models/vrcx.js';
import { getVrcxStatus } from '../../../services/vrcx/index.js';
import { readOnlyToolAnnotations } from '../../../utils/toolAnnotations.js';
import { toolName } from '../../../utils/toolNames.js';
import { toolResult, withToolErrors } from '../../../utils/toolResponses.js';

export function registerVrcxStatusTool(server: McpServer): void {
  server.registerTool(
    toolName('vrcx.db.status'),
    {
      description: 'Check the local VRCX database and active user.',
      inputSchema: VrcxStatusInputSchema,
      outputSchema: VrcxStatusOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async () => {
      const result = await getVrcxStatus(vrcxOptions());

      return toolResult({
        enabled: result.enabled,
        available: result.available,
        db: result.paths.db,
        worldDb: result.paths.worldDb,
        vrcxJson: result.paths.vrcxJson,
        activeUserId: result.activeUserId,
        userPrefix: result.userPrefix,
        databaseVersion: result.databaseVersion,
        warnings: result.warnings.length > 0 ? result.warnings : undefined,
      });
    })
  );
}
