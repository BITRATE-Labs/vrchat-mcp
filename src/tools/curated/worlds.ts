import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { profileMemo } from './vrcx/options.js';
import { shapeReadData } from '../../core/readTools.js';
import {
  WorldFavoritesInputSchema,
  WorldFavoritesOutputSchema,
  WorldInstancesInputSchema,
  WorldInstancesOverviewOutputSchema,
  WorldProfileInputSchema,
  WorldProfileOutputSchema,
  WorldSearchInputSchema,
  WorldSearchOutputSchema,
} from '../../models/worlds.js';
import {
  getWorldInstancesOverview,
  getWorldProfile,
  listFavoriteWorlds,
  resolveWorldId,
  searchWorlds,
} from '../../services/worlds/index.js';
import { getVrcxWorldMemo } from '../../services/vrcx/index.js';
import { readOnlyToolAnnotations } from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { toolError, toolResult, withToolErrors } from '../../utils/toolResponses.js';

function worldList(
  { worlds, page, stale }: Awaited<ReturnType<typeof searchWorlds>>,
  includeTags?: boolean
) {
  return {
    total: worlds.length,
    stale,
    page,
    worlds,
    notes: includeTags ? ['Tags are included verbatim and may be noisy.'] : undefined,
  };
}

async function resolveToolWorld(args?: { worldId?: string; name?: string }) {
  const resolved = await resolveWorldId({ worldId: args?.worldId, name: args?.name });
  if (resolved.ok) return resolved;
  return {
    ok: false,
    error: toolError(resolved.reason, {
      status: resolved.status,
      message: resolved.reason,
      nextSteps: resolved.nextSteps,
    }),
  } as const;
}

export function registerCuratedWorldTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.worlds.search'),
    {
      description: 'Search worlds by name and return compact results.',
      inputSchema: WorldSearchInputSchema,
      outputSchema: WorldSearchOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const query = String(args?.query ?? '').trim();
      if (!query) return toolError('query is required');

      const result = await searchWorlds({
        ...(args ?? {}),
        query,
      });

      return toolResult({ query, ...worldList(result, args?.includeTags) });
    })
  );

  server.registerTool(
    toolName('vrchat.worlds.favorites'),
    {
      description: 'List favorited worlds with compact results.',
      inputSchema: WorldFavoritesInputSchema,
      outputSchema: WorldFavoritesOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const result = await listFavoriteWorlds({
        ...(args ?? {}),
      });

      return toolResult(worldList(result, args?.includeTags));
    })
  );

  server.registerTool(
    toolName('vrchat.world.profile'),
    {
      description: 'Get a world by ID or name. For AI usage, request fields aiDisclosure and tags.',
      inputSchema: WorldProfileInputSchema,
      outputSchema: WorldProfileOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolWorld(args);
      if (!resolved.ok) return resolved.error;

      const result = await getWorldProfile(resolved.worldId);
      const shaped = shapeReadData(result.world, args);

      const vrcxMemo = await profileMemo((options) =>
        getVrcxWorldMemo({ ...options, worldId: resolved.worldId })
      );

      return toolResult({
        worldId: resolved.worldId,
        resolvedBy: resolved.resolvedBy,
        stale: result.stale,
        world: shaped,
        vrcxMemo,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.world.instances_overview'),
    {
      description: 'Summarize world instances by access type and region.',
      inputSchema: WorldInstancesInputSchema,
      outputSchema: WorldInstancesOverviewOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolWorld(args);
      if (!resolved.ok) return resolved.error;

      const result = await getWorldInstancesOverview(resolved.worldId);
      return toolResult({
        worldId: resolved.worldId,
        resolvedBy: resolved.resolvedBy,
        stale: result.stale,
        instances: result.summary,
      });
    })
  );
}
