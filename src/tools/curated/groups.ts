import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shapeReadData } from '../../core/readTools.js';
import {
  GroupEventGetInputSchema,
  GroupEventGetOutputSchema,
  GroupEventNextInputSchema,
  GroupEventNextOutputSchema,
  GroupEventsListInputSchema,
  GroupEventsListOutputSchema,
  GroupEventsUpcomingInputSchema,
  GroupEventsUpcomingOutputSchema,
  GroupInstancesOverviewInputSchema,
  GroupInstancesOverviewOutputSchema,
  GroupMembersInputSchema,
  GroupMembersOutputSchema,
  GroupProfileInputSchema,
  GroupProfileOutputSchema,
  GroupRolesInputSchema,
  GroupRolesManageInputSchema,
  GroupRolesManageToolSchema,
  GroupRolesManageOutputSchema,
  GroupRolesOutputSchema,
  GroupSearchInputSchema,
  GroupSearchOutputSchema,
} from '../../models/groups.js';
import {
  getGroupEvent,
  getGroupInstancesOverview,
  getGroupNextEvent,
  getGroupProfile,
  getGroupRoleTemplates,
  listGroupEvents,
  listGroupEventsUpcoming,
  listGroupMembers,
  listGroupRoles,
  manageGroupRole,
  searchGroups,
} from '../../services/groups/index.js';
import {
  destructiveToolAnnotations,
  readOnlyToolAnnotations,
} from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { resolveToolGroup } from './groupAccess.js';
import { toolError, toolResult, withToolErrors } from '../../utils/toolResponses.js';

const DEFAULT_GROUP_INSTANCES_MAX = 100;

export function registerCuratedGroupTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.groups.search'),
    {
      description: 'Search groups by name or shortCode.',
      inputSchema: GroupSearchInputSchema,
      outputSchema: GroupSearchOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const query = String(args?.query ?? '').trim();
      if (!query) return toolError('query is required.');

      const result = await searchGroups({ ...(args ?? {}), query });
      return toolResult({
        query,
        pageSize: result.pageSize,
        maxPages: result.maxPages,
        totalGroups: result.groups.length,
        truncated: result.truncated,
        stale: result.stale,
        page: result.page,
        groups: result.groups,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.profile'),
    {
      description: 'Get a group profile by groupId or shortCode.',
      inputSchema: GroupProfileInputSchema,
      outputSchema: GroupProfileOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolGroup(args, 'read');
      if (!resolved.ok) return resolved.error;

      const { group, stale } = await getGroupProfile(resolved.groupId);
      const shaped = shapeReadData(group, args);

      return toolResult({
        groupId: resolved.groupId,
        stale,
        group: shaped,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.members'),
    {
      description:
        'Page members or use view=all. Check incomplete and confirm absence with getGroupMember.',
      inputSchema: GroupMembersInputSchema,
      outputSchema: GroupMembersOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolGroup(args, 'read');
      if (!resolved.ok) return resolved.error;

      const { members, ...metadata } = await listGroupMembers(resolved.groupId, args ?? {});
      return toolResult({
        groupId: resolved.groupId,
        returnedMembers: members.length,
        ...metadata,
        members,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.roles'),
    {
      description: 'List group roles or role templates with compact fields.',
      inputSchema: GroupRolesInputSchema,
      outputSchema: GroupRolesOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = GroupRolesInputSchema.parse(args ?? {});
      if (input.view === 'templates') {
        const result = await getGroupRoleTemplates();
        return toolResult({ view: input.view, templates: result.templates });
      }

      const resolved = await resolveToolGroup(input, 'read');
      if (!resolved.ok) return resolved.error;
      const result = await listGroupRoles(resolved.groupId);
      return toolResult({
        view: input.view,
        groupId: resolved.groupId,
        totalRoles: result.roles.length,
        roles: result.roles,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.roles.manage'),
    {
      description: 'Assign/remove member roles or create/update/delete group role definitions.',
      inputSchema: GroupRolesManageToolSchema,
      outputSchema: GroupRolesManageOutputSchema,
      annotations: destructiveToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = GroupRolesManageInputSchema.parse(args);
      const resolved = await resolveToolGroup(input, 'write');
      if (!resolved.ok) return resolved.error;
      const result = await manageGroupRole(resolved.groupId, input);
      return toolResult({
        action: input.action,
        groupId: resolved.groupId,
        userId: 'userId' in input ? input.userId : undefined,
        groupRoleId: 'groupRoleId' in input ? input.groupRoleId : undefined,
        ...result,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.events.list'),
    {
      description: 'List group calendar events.',
      inputSchema: GroupEventsListInputSchema,
      outputSchema: GroupEventsListOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolGroup(args, 'read');
      if (!resolved.ok) return resolved.error;

      const result = await listGroupEvents(resolved.groupId, args ?? {});
      const shapedEvents = shapeReadData(result.events, args);
      return toolResult({
        groupId: resolved.groupId,
        date: result.date,
        pageSize: result.pageSize,
        maxPages: result.maxPages,
        maxItems: result.maxItems,
        totalEvents: Array.isArray(result.events) ? result.events.length : 0,
        truncated: result.truncated,
        stale: result.stale,
        page: result.page,
        events: shapedEvents as unknown[],
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.event.get'),
    {
      description: 'Get a single group calendar event.',
      inputSchema: GroupEventGetInputSchema,
      outputSchema: GroupEventGetOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolGroup(args, 'read');
      if (!resolved.ok) return resolved.error;

      const result = await getGroupEvent(resolved.groupId, args ?? {});
      const event = shapeReadData(result.event, args);
      return toolResult({
        groupId: resolved.groupId,
        calendarId: args?.calendarId,
        stale: result.stale,
        event,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.event.next'),
    {
      description: 'Get the next upcoming calendar event for a group.',
      inputSchema: GroupEventNextInputSchema,
      outputSchema: GroupEventNextOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolGroup(args, 'read');
      if (!resolved.ok) return resolved.error;

      const result = await getGroupNextEvent(resolved.groupId);
      const event = shapeReadData(result.event, args);
      return toolResult({
        groupId: resolved.groupId,
        stale: result.stale,
        event,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.events.upcoming'),
    {
      description: 'List upcoming group events in a time window.',
      inputSchema: GroupEventsUpcomingInputSchema,
      outputSchema: GroupEventsUpcomingOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolGroup(args, 'read');
      if (!resolved.ok) return resolved.error;

      const result = await listGroupEventsUpcoming(resolved.groupId, args ?? {});
      const shapedEvents = shapeReadData(result.events, args);
      return toolResult({
        groupId: resolved.groupId,
        from: result.from.toISOString(),
        to: result.to.toISOString(),
        windowHours: result.windowHours,
        pageSize: result.pageSize,
        maxPages: result.maxPages,
        maxItems: result.maxItems,
        totalEvents: Array.isArray(result.events) ? result.events.length : 0,
        truncated: result.truncated,
        stale: result.stale,
        segments: result.segments,
        events: shapedEvents as unknown[],
      });
    })
  );

  server.registerTool(
    toolName('vrchat.group.instances.overview'),
    {
      description: 'Summarize active group instances.',
      inputSchema: GroupInstancesOverviewInputSchema,
      outputSchema: GroupInstancesOverviewOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const resolved = await resolveToolGroup(args, 'read');
      if (!resolved.ok) return resolved.error;

      const maxInstances =
        typeof args?.maxInstances === 'number'
          ? Math.floor(args.maxInstances)
          : DEFAULT_GROUP_INSTANCES_MAX;
      const result = await getGroupInstancesOverview(resolved.groupId, maxInstances);
      return toolResult({
        groupId: resolved.groupId,
        totalInstances: result.instances.length,
        totalMembers: result.totalMembers,
        stale: result.stale,
        instances: result.instances,
      });
    })
  );
}
