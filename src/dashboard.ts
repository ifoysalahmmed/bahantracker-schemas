import { z } from 'zod';
import { Id, PageQuery, UtcTime, paged } from './common.js';
import { DayDistance, Motion } from './vehicles.js';

export const DASHBOARD_DAYS = 14;

export const DASHBOARD_WEEK_OBJECTS = 10;

export const DashboardQuery = z.object({
  objectId: Id.optional(),
});

export type DashboardQuery = z.infer<typeof DashboardQuery>;

export const WeekObject = z.object({
  objectId: Id,
  thisWeekM: z.number().min(0),
  lastWeekM: z.number().min(0),
});

export type WeekObject = z.infer<typeof WeekObject>;

export const DashboardSummary = z.object({
  days: z.array(DayDistance).length(DASHBOARD_DAYS),
  alarmsToday: z.int().min(0),
  weekObjects: z.array(WeekObject).max(DASHBOARD_WEEK_OBJECTS),
});

export type DashboardSummary = z.infer<typeof DashboardSummary>;

export const TimelineQuery = PageQuery;

export type TimelineQuery = z.infer<typeof TimelineQuery>;

export const TimelineSegment = z.object({
  kind: Motion,
  startS: z.int().min(0),
  endS: z.int().min(0).nullable(),
});

export type TimelineSegment = z.infer<typeof TimelineSegment>;

export const TimelineObject = z.object({
  objectId: Id,
  driveS: z.int().min(0),
  idleS: z.int().min(0),
  distanceM: z.number().min(0),
  segments: z.array(TimelineSegment),
});

export type TimelineObject = z.infer<typeof TimelineObject>;

export const Timeline = paged(TimelineObject).extend({
  from: UtcTime,
});

export type Timeline = z.infer<typeof Timeline>;
