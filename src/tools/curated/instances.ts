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
import { toolResult, withToolErrors } from '../../utils/toolResponses.js';

export function registerCuratedInstanceTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.instance.options'),
    {
      description: 'List category and vibe IDs for instances.',
      inputSchema: InstanceOptionsSchema,
      outputSchema: InstanceOptionsOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      InstanceOptionsSchema.parse(args);
      return toolResult(await getInstanceOptions());
    })
  );

  server.registerTool(
    toolName('vrchat.instances.discover'),
    {
      description: 'Find discoverable instances. Order can change.',
      inputSchema: InstanceDiscoverySchema,
      outputSchema: InstanceDiscoveryOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) =>
      toolResult(await discoverInstances(InstanceDiscoverySchema.parse(args)))
    )
  );

  server.registerTool(
    toolName('vrchat.instance.create'),
    {
      description: 'Create an instance. Use vrchat_instance_options for category and vibe IDs.',
      inputSchema: InstanceCreateSchema,
      outputSchema: InstanceCreateOutputSchema,
      annotations: writeToolAnnotations,
    },
    withToolErrors(async (args) => {
      const prepared = prepareInstanceCreate(InstanceCreateSchema.parse(args));
      if (!prepared.ok) throw new Error(prepared.reason);
      return toolResult(await createInstance(prepared.request));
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
    withToolErrors(async (args) => {
      const input = InstanceLinkEventSchema.parse(args);
      const result = await linkInstanceToCalendarEvent(input);
      return toolResult({
        ...result,
        groupId: input.groupId,
        calendarId: input.calendarId,
        location: `${input.worldId}:${input.instanceId}`,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.instance.announce'),
    {
      description: 'Preview a group instance notice. Set send=true while there to post.',
      inputSchema: InstanceAnnouncementSchema,
      outputSchema: InstanceAnnouncementOutputSchema,
      annotations: writeToolAnnotations,
    },
    withToolErrors(async (args) =>
      toolResult(await announceToInstance(InstanceAnnouncementSchema.parse(args)))
    )
  );
}
