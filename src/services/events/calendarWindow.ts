import {
  getMonthKeys,
  monthKeyToDateTime,
  parseEventTime,
  type CalendarEventRecord,
} from './utils.js';

export interface PageInfo {
  pages: number;
  items: number;
  pageSize: number;
  offsetStart: number;
  truncated: boolean;
}

interface CalendarPage {
  data: CalendarEventRecord[];
  page?: PageInfo;
}

function compareEventTimes(a: CalendarEventRecord, b: CalendarEventRecord) {
  const aTime = parseEventTime(a?.startsAt);
  const bTime = parseEventTime(b?.startsAt);
  if (aTime === null && bTime === null) return 0;
  if (aTime === null) return 1;
  if (bTime === null) return -1;
  return aTime - bTime;
}

function appendEvents(
  batch: CalendarEventRecord[],
  events: CalendarEventRecord[],
  seen: Set<string>,
  from: Date,
  to: Date
) {
  for (const event of batch) {
    const time = parseEventTime(event.startsAt);
    if (time === null || !(time >= from.getTime() && time < to.getTime())) continue;
    if (typeof event.id === 'string') {
      if (seen.has(event.id)) continue;
      seen.add(event.id);
    }
    events.push(event);
  }
}

export async function collectCalendarWindow(
  { fromDate, toDate, maxItems }: { fromDate: Date; toDate: Date; maxItems: number },
  fetchMonth: (date: string, remaining: number) => Promise<CalendarPage>
) {
  const segments: { date: string; page?: PageInfo }[] = [];
  const collected: CalendarEventRecord[] = [];
  const seenIds = new Set<string>();
  let truncated = false;

  for (const date of getMonthKeys(fromDate, toDate)) {
    const remaining = maxItems - collected.length;
    if (remaining <= 0) {
      truncated = true;
      break;
    }
    const { data, page } = await fetchMonth(monthKeyToDateTime(date), remaining);
    appendEvents(data, collected, seenIds, fromDate, toDate);
    segments.push(page ? { date, page } : { date });
    if (page?.truncated) truncated = true;
  }

  collected.sort(compareEventTimes);
  const events = collected.slice(0, maxItems);
  return { events, truncated: truncated || events.length < collected.length, segments };
}
