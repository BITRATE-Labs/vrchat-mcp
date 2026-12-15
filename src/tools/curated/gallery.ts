import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallError } from '../../core/client.js';
import {
  GalleryImagesInputSchema,
  GalleryImagesOutputSchema,
  GalleryImageDeleteInputSchema,
  GalleryImageDeleteOutputSchema,
} from '../../models/gallery.js';
import { listGalleryImages, deleteGalleryImage } from '../../services/uploads/gallery.js';
import {
  readOnlyToolAnnotations,
  destructiveToolAnnotations,
} from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { textContent, toolError } from '../../utils/toolResponses.js';

export function registerCuratedGalleryTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.gallery.image.delete'),
    {
      description:
        'Delete one of your gallery images by file ID. Check references first to avoid breaking posts or events.',
      inputSchema: GalleryImageDeleteInputSchema,
      outputSchema: GalleryImageDeleteOutputSchema,
      annotations: destructiveToolAnnotations,
    },
    async (args) => {
      try {
        const payload = await deleteGalleryImage(args);
        return {
          content: textContent(JSON.stringify(payload, null, 2)),
          structuredContent: payload,
        };
      } catch (err) {
        return toolError(
          err instanceof Error ? err.message : 'Unknown error',
          err instanceof CallError ? err.payload : undefined
        );
      }
    }
  );
  server.registerTool(
    toolName('vrchat.gallery.images'),
    {
      description:
        'List your full gallery with IDs for attaching images.',
      inputSchema: GalleryImagesInputSchema,
      outputSchema: GalleryImagesOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    async (args) => {
      try {
        GalleryImagesInputSchema.parse(args);
        const payload = await listGalleryImages();
        return {
          content: textContent(JSON.stringify(payload, null, 2)),
          structuredContent: payload,
        };
      } catch (err) {
        return toolError(
          err instanceof Error ? err.message : 'Unknown error',
          err instanceof CallError ? err.payload : undefined
        );
      }
    }
  );
}
