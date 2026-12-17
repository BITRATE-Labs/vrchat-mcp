import { type McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shapeReadData } from '../../core/readTools.js';
import {
  CalendarEventCreateSchema,
  CalendarEventDeleteSchema,
  CalendarEventFollowSchema,
  CalendarEventUpdateSchema,
  CalendarEventWriteOutputSchema,
  EventsDiscoverInputSchema,
  EventsDiscoverOutputSchema,
  EventsSearchInputSchema,
  EventsSearchOutputSchema,
  EventsUpcomingInputSchema,
  EventsUpcomingOutputSchema,
} from '../../models/events.js';
import {
  buildCalendarCreateRequest,
  buildCalendarUpdateRequest,
  createCalendarEvent,
  deleteCalendarEvent,
  discoverEvents,
  followCalendarEvent,
  listUpcomingEvents,
  searchEvents,
  updateCalendarEvent,
} from '../../services/events/curated.js';
import { checkGroupAllowed } from '../../services/groups/index.js';
import {
  destructiveToolAnnotations,
  readOnlyToolAnnotations,
  writeToolAnnotations,
} from '../../utils/toolAnnotations.js';
import { toolName } from '../../utils/toolNames.js';
import { toolError, toolResult, withToolErrors } from '../../utils/toolResponses.js';

export function registerCuratedEventTools(server: McpServer): void {
  server.registerTool(
    toolName('vrchat.events.discover'),
    {
      description: 'Find public events by category or tag.',
      inputSchema: EventsDiscoverInputSchema,
      outputSchema: EventsDiscoverOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const result = await discoverEvents(args ?? {});
      const events = shapeReadData(result.events, args);
      return toolResult({
        scope: result.scope,
        pageSize: result.pageSize,
        maxPages: result.maxPages,
        maxItems: result.maxItems,
        totalEvents: result.totalEvents,
        truncated: result.truncated,
        nextCursor: result.nextCursor,
        page: result.page,
        events: events as unknown[],
      });
    })
  );

  server.registerTool(
    toolName('vrchat.events.upcoming'),
    {
      description: 'List upcoming events (default 7 days).',
      inputSchema: EventsUpcomingInputSchema,
      outputSchema: EventsUpcomingOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const result = await listUpcomingEvents(args ?? {});
      return toolResult({
        from: result.from.toISOString(),
        to: result.to.toISOString(),
        windowHours: result.windowHours,
        pageSize: result.pageSize,
        maxPages: result.maxPages,
        maxItems: result.maxItems,
        totalEvents: result.totalEvents,
        truncated: result.truncated,
        segments: result.segments,
        events: result.events,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.events.search'),
    {
      description: 'Search calendar events by term.',
      inputSchema: EventsSearchInputSchema,
      outputSchema: EventsSearchOutputSchema,
      annotations: readOnlyToolAnnotations,
    },
    withToolErrors(async (args) => {
      const result = await searchEvents(args ?? {});
      return toolResult({
        searchTerm: result.searchTerm,
        utcOffset: result.utcOffset,
        pageSize: result.pageSize,
        maxPages: result.maxPages,
        totalEvents: result.totalEvents,
        truncated: result.truncated,
        page: result.page,
        events: result.events as unknown[],
      });
    })
  );

  server.registerTool(
    toolName('vrchat.event.create'),
    {
      description: 'Create a group calendar event.',
      inputSchema: CalendarEventCreateSchema,
      outputSchema: CalendarEventWriteOutputSchema,
      annotations: writeToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = CalendarEventCreateSchema.parse(args);
      const allowed = checkGroupAllowed(input.groupId);
      if (!allowed.ok) {
        return toolError(allowed.reason);
      }
      const request = buildCalendarCreateRequest(input);
      const event = await createCalendarEvent(input.groupId, request);
      return toolResult({
        status: 'created',
        event: event ?? null,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.event.update'),
    {
      description: 'Edit the specified event. Recurring targets require targetKind.',
      inputSchema: CalendarEventUpdateSchema,
      outputSchema: CalendarEventWriteOutputSchema,
      annotations: writeToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = CalendarEventUpdateSchema.parse(args);
      const allowed = checkGroupAllowed(input.groupId);
      if (!allowed.ok) {
        return toolError(allowed.reason);
      }
      const request = buildCalendarUpdateRequest(input);
      const event = await updateCalendarEvent(
        input.groupId,
        input.calendarId,
        request,
        input.targetKind
      );
      return toolResult({
        status: 'updated',
        event: event ?? null,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.event.follow'),
    {
      description: 'Follow or unfollow a group calendar event.',
      inputSchema: CalendarEventFollowSchema,
      outputSchema: CalendarEventWriteOutputSchema,
      annotations: writeToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = CalendarEventFollowSchema.parse(args);
      const allowed = checkGroupAllowed(input.groupId);
      if (!allowed.ok) {
        return toolError(allowed.reason);
      }
      const event = await followCalendarEvent(input);
      return toolResult({
        status: input.isFollowing ? 'followed' : 'unfollowed',
        event: event ?? null,
      });
    })
  );

  server.registerTool(
    toolName('vrchat.event.delete'),
    {
      description: 'Check target kind and delete a group event.',
      inputSchema: CalendarEventDeleteSchema,
      outputSchema: CalendarEventWriteOutputSchema,
      annotations: destructiveToolAnnotations,
    },
    withToolErrors(async (args) => {
      const input = CalendarEventDeleteSchema.parse(args);
      const allowed = checkGroupAllowed(input.groupId);
      if (!allowed.ok) {
        return toolError(allowed.reason);
      }
      const deletion = await deleteCalendarEvent(input.groupId, input.calendarId, input.targetKind);
      return toolResult({
        status: 'deleted',
        event: deletion.event,
        result: deletion.result ?? null,
      });
    })
  );
}
