import { z } from 'zod';
import { ActivityAction, ActorRole } from './activity.js';
import { UtcTime } from './common.js';
import { changed, inOrder, listed } from './log-parts.js';
import {
  LogActor,
  LogChange,
  LogCursor,
  LogEntryId,
  LogRange,
  LogTarget,
} from './log.js';
import { ServerAddress } from './objects.js';
import { HistoryDays, PackageFeature } from './packages.js';
import { ReportName } from './reports.js';

export const StaffLogKind = z.enum([
  'clients',
  'vehicles',
  'zones',
  'staff',
  'packages',
  'leads',
  'login_as',
]);

export type StaffLogKind = z.infer<typeof StaffLogKind>;

export const LogTrackerField = z.enum(['imei', 'sim']);

export type LogTrackerField = z.infer<typeof LogTrackerField>;

export const LogReseller = z.object({
  name: z.string().nullable(),
});

export type LogReseller = z.infer<typeof LogReseller>;

export const LogMovedTo = z.object({
  client: z.string().nullable(),
  vehicle: z.string().nullable(),
});

export type LogMovedTo = z.infer<typeof LogMovedTo>;

export const StaffLogChange = z.discriminatedUnion('field', [
  ...LogChange.options,
  changed(LogTrackerField, z.string()),
  changed(z.literal('serverAddress'), ServerAddress),
  changed(z.literal('historyDays'), HistoryDays),
  changed(z.literal('reseller'), LogReseller),
  changed(z.literal('movedTo'), LogMovedTo),
  listed(z.literal('features'), z.array(PackageFeature)),
  listed(z.literal('reports'), z.array(ReportName)),
]);

export type StaffLogChange = z.infer<typeof StaffLogChange>;

export const StaffLogTarget = LogTarget.extend({
  type: z.enum([...LogTarget.shape.type.options, 'staff', 'package', 'lead']),
});

export type StaffLogTarget = z.infer<typeof StaffLogTarget>;

export const StaffLogClient = z.object({
  id: z.string(),
  name: z.string().nullable(),
  deleted: z.boolean(),
});

export type StaffLogClient = z.infer<typeof StaffLogClient>;

export const StaffLogItem = z.object({
  action: ActivityAction,
  client: StaffLogClient.nullable(),
  target: StaffLogTarget,
  changes: z.array(StaffLogChange),
});

export type StaffLogItem = z.infer<typeof StaffLogItem>;

export const StaffLogActor = LogActor.extend({
  role: ActorRole.nullable(),
  loginAs: z.boolean().nullable(),
});

export type StaffLogActor = z.infer<typeof StaffLogActor>;

export const StaffLogEntry = z.object({
  id: LogEntryId,
  time: UtcTime,
  actor: StaffLogActor,
  count: z.int().min(1),
  items: z.array(StaffLogItem).min(1),
  more: z.boolean(),
});

export type StaffLogEntry = z.infer<typeof StaffLogEntry>;

export const StaffLogEntryQuery = z.object({
  kind: StaffLogKind.optional(),
});

export type StaffLogEntryQuery = z.infer<typeof StaffLogEntryQuery>;

export const StaffLogQuery = StaffLogEntryQuery.extend(LogRange.shape).refine(
  inOrder,
  {
    path: ['to'],
  },
);

export type StaffLogQuery = z.infer<typeof StaffLogQuery>;

export const StaffLogPage = z.object({
  entries: z.array(StaffLogEntry),
  next: LogCursor.nullable(),
});

export type StaffLogPage = z.infer<typeof StaffLogPage>;
