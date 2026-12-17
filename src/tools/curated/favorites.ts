import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  FavoriteAddInputSchema,
  FavoriteRemoveInputSchema,
  FavoritesReadInputSchema,
  FavoriteWriteOutputSchema,
  FavoritesReadOutputSchema,
} from '../../models/favorites.js';
import {
  addFavorite,
  getFavoriteGroup,
  getFavoriteLimits,
  listFavoriteGroups,
  listFavorites,
  listFavoritedAvatars,
  removeFavorite,
} from '../../services/favorites/index.js';
import {
  readOnlyToolAnnotations,
  destructiveToolAnnotations,
  writeToolAnnotations,
} from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { toolResult, withToolErrors } from '../../utils/toolResponses.js';

export function registerCuratedFavoriteTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.favorites'),
    {
      description: 'List favorites, groups, limits or saved avatars.',
      inputSchema: FavoritesReadInputSchema,
      outputSchema: FavoritesReadOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = FavoritesReadInputSchema.parse(args ?? {});
      if (input.view === 'groups') {
        const result = await listFavoriteGroups(input);
        return toolResult({
          view: input.view,
          total: result.groups.length,
          page: result.page,
          groups: result.groups,
        });
      }
      if (input.view === 'group') {
        const result = await getFavoriteGroup(input);
        return toolResult({ view: input.view, group: result.group });
      }
      if (input.view === 'limits') {
        const result = await getFavoriteLimits();
        return toolResult({ view: input.view, limits: result.limits });
      }
      if (input.view === 'avatars') {
        const result = await listFavoritedAvatars(input);
        return toolResult({
          view: input.view,
          total: result.avatars.length,
          page: result.page,
          avatars: result.avatars,
        });
      }

      const result = await listFavorites(input);
      return toolResult({
        view: input.view,
        total: result.favorites.length,
        page: result.page,
        favorites: result.favorites,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.favorite.add'),
    {
      description: 'Add a user, avatar, or world to a favorite group.',
      inputSchema: FavoriteAddInputSchema,
      outputSchema: FavoriteWriteOutputSchema,
      annotations: writeToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = FavoriteAddInputSchema.parse(args);
      const result = await addFavorite(input);
      return toolResult({ status: 'added', favorite: result.favorite });
    })
  );

  server.registerTool(
    toolName('vrchat.favorite.remove'),
    {
      description: 'Remove a favorite by favoriteRecordId from vrchat_favorites.',
      inputSchema: FavoriteRemoveInputSchema,
      outputSchema: FavoriteWriteOutputSchema,
      annotations: destructiveToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = FavoriteRemoveInputSchema.parse(args);
      const result = await removeFavorite(input);
      return toolResult({ status: 'removed', result: result.result });
    })
  );
}
