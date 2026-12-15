import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  InstanceAnnouncementOutputSchema,
  InstanceAnnouncementSchema,
  InstanceCreateOutputSchema,
  InstanceCreateSchema,
  InstanceDiscoveryOutputSchema,
  InstanceDiscoverySchema,
  InstanceLinkEventOutputSchema,
  InstanceLinkEventSchema,
  InstanceOptionsOutputSchema,
  InstanceOptionsSchema,
} from '../../models/instances.js';
import {
  announceToInstance,
  createInstance,
  discoverInstances,
  getInstanceOptions,
  linkInstanceToCalendarEvent,
  prepareInstanceCreate,
} from '../../services/instances/index.js';
import { readOnlyToolAnnotations, writeToolAnnotations } from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { textContent, toolError } from '../../utils/toolResponses.js';

async function instanceResult(run: () => Promise<Record<string, unknown>>) {
  try {
    const payload = await run();
    return { content: textContent(JSON.stringify(payload, null, 2)), structuredContent: payload };
  } catch (err) {
    return toolError(err instanceof Error ? err.message : 'Unknown error');
  }
}

export function registerCuratedInstanceTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.instance.options'),
    {
      description:
        'List category and vibe IDs for instances.',
      inputSchema: InstanceOptionsSchema,
      outputSchema: InstanceOptionsOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    (args) =>
      instanceResult(() => {
        InstanceOptionsSchema.parse(args);
        return getInstanceOptions();
      })
  );

  server.registerTool(
    toolName('vrchat.instances.discover'),
    {
      description:
        'Find discoverable instances. Order can change.',
      inputSchema: InstanceDiscoverySchema,
      outputSchema: InstanceDiscoveryOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    (args) => instanceResult(() => discoverInstances(InstanceDiscoverySchema.parse(args)))
  );

  server.registerTool(
    toolName('vrchat.instance.create'),
    {
      description: 'Create an instance. Use vrchat_instance_options for category and vibe IDs.',
      inputSchema: InstanceCreateSchema,
      outputSchema: InstanceCreateOutputSchema,
      annotations: writeToolAnnotations,
    },
    (args) =>
      instanceResult(() => {
        const prepared = prepareInstanceCreate(InstanceCreateSchema.parse(args));
        if (!prepared.ok) throw new Error(prepared.reason);
        return createInstance(prepared.request);
      })
  );

  server.registerTool(
    toolName('vrchat.instance.link_event'),
    {
      description: 'Link an allowlisted group instance to its event without notifying.',
      inputSchema: InstanceLinkEventSchema,
      outputSchema: InstanceLinkEventOutputSchema,
      annotations: writeToolAnnotations,
    },
    (args) =>
      instanceResult(async () => {
        const input = InstanceLinkEventSchema.parse(args);
        const result = await linkInstanceToCalendarEvent(input);
        return {
          ...result,
          groupId: input.groupId,
          calendarId: input.calendarId,
          location: `${input.worldId}:${input.instanceId}`,
        };
      })
  );

  server.registerTool(
    toolName('vrchat.instance.announce'),
    {
      description:
        'Preview a group instance notice. Set send=true while there to post.',
      inputSchema: InstanceAnnouncementSchema,
      outputSchema: InstanceAnnouncementOutputSchema,
      annotations: writeToolAnnotations,
    },
    (args) => instanceResult(() => announceToInstance(InstanceAnnouncementSchema.parse(args)))
  );
}
