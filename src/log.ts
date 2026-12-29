import { z } from 'zod';
import { UserRight } from './accounts.js';
import { ActivityAction } from './activity.js';
import { ClientType } from './clients.js';
import { DateOnly, UtcTime } from './common.js';
import { AlarmType } from './history.js';
import { ObjectType } from './objects.js';
import { ZoneColor, ZoneKind } from './zones.js';

export const LOG_PAGE_SIZE = 50;

export const LOG_PREVIEW_SIZE = 10;

export const LOG_ENTRY_ITEMS_MAX = 1000;

export const LogKind = z.enum(['vehicles', 'zones', 'users', 'account']);

export type LogKind = z.infer<typeof LogKind>;

export const LogTextField = z.enum([
  'name',
  'username',
  'roleName',
  'email',
  'phone',
  'plate',
  'driverName',
  'trackerModel',
  'package',
  'reason',
]);

export type LogTextField = z.infer<typeof LogTextField>;

export const LogNumberField = z.enum([
  'speedLimitKmh',
  'idleMinutes',
  'odometerKm',
  'kmPerLitre',
  'accountCap',
]);

export type LogNumberField = z.infer<typeof LogNumberField>;

export const LogDateField = z.enum(['installationDate', 'inactiveDate']);

export type LogDateField = z.infer<typeof LogDateField>;

export const LogFlagField = z.enum([
  'allVehicles',
  'alarmOnEnter',
  'alarmOnExit',
]);

export type LogFlagField = z.infer<typeof LogFlagField>;

export const LogZoneShape = z.object({
  kind: ZoneKind,
  radiusM: z.number().nullable(),
});

export type LogZoneShape = z.infer<typeof LogZoneShape>;

export const LogNames = z.object({
  count: z.int().min(0),
  names: z.array(z.string()),
});

export type LogNames = z.infer<typeof LogNames>;

const changed = <F extends z.ZodType, V extends z.ZodType>(
  field: F,
  value: V,
) =>
  z.object({
    field,
    old: value.nullable(),
    new: value.nullable(),
  });

const listed = <F extends z.ZodType, V extends z.ZodType>(field: F, value: V) =>
  z.object({
    field,
    added: value,
    removed: value,
  });

export const LogChange = z.discriminatedUnion('field', [
  changed(LogTextField, z.string()),
  changed(LogNumberField, z.number()),
  changed(LogDateField, DateOnly),
  changed(LogFlagField, z.boolean()),
  changed(z.literal('vehicleType'), ObjectType),
  changed(z.literal('clientType'), ClientType),
  changed(z.literal('zoneColor'), ZoneColor),
  changed(z.literal('zoneShape'), LogZoneShape),
  listed(z.literal('alarms'), z.array(AlarmType)),
  listed(z.literal('rights'), z.array(UserRight)),
  listed(z.literal('vehicles'), LogNames),
]);

export type LogChange = z.infer<typeof LogChange>;

export const ClientLogAction = ActivityAction.extract([
  'account.create',
  'account.update',
  'account.disable',
  'account.enable',
  'account.delete',
  'account.password_reset',
  'account.password_change',
  'account.sms_password_reset',
  'account.vehicles_change',
  'client.create',
  'client.update',
  'client.disable',
  'client.enable',
  'client.account_cap_change',
  'client.package_change',
  'object.create',
  'object.update',
  'object.device_change',
  'object.device_move',
  'object.expiry_change',
  'object.package_change',
  'object.disable',
  'object.enable',
  'object.speed_limit_change',
  'object.odometer_change',
  'object.alarm_settings_change',
  'engine.lock',
  'engine.unlock',
  'engine.cancel',
  'zone.create',
  'zone.update',
  'zone.delete',
]);

export type ClientLogAction = z.infer<typeof ClientLogAction>;

export const LogTarget = z.object({
  type: z.enum(['vehicle', 'zone', 'user', 'account']),
  name: z.string().nullable(),
  deleted: z.boolean(),
});

export type LogTarget = z.infer<typeof LogTarget>;

export const LogItem = z.object({
  action: ClientLogAction,
  target: LogTarget,
  changes: z.array(LogChange),
});

export type LogItem = z.infer<typeof LogItem>;

export const LogActor = z.object({
  name: z.string(),
  support: z.boolean(),
});

export type LogActor = z.infer<typeof LogActor>;

export const LogEntryId = z
  .string()
  .regex(/^(?:0|[1-9][0-9]{0,15})_[1-9][0-9]{0,3}$/);

export type LogEntryId = z.infer<typeof LogEntryId>;

export const LogEntry = z.object({
  id: LogEntryId,
  time: UtcTime,
  actor: LogActor,
  count: z.int().min(1),
  items: z.array(LogItem).min(1),
  more: z.boolean(),
});

export type LogEntry = z.infer<typeof LogEntry>;

export const LogCursor = z.string().regex(/^(?:0|[1-9][0-9]{0,15})$/);

export type LogCursor = z.infer<typeof LogCursor>;

export const LogEntryQuery = z.object({
  kind: LogKind.optional(),
});

export type LogEntryQuery = z.infer<typeof LogEntryQuery>;

export const LogQuery = LogEntryQuery.extend({
  from: UtcTime.optional(),
  to: UtcTime.optional(),
  cursor: LogCursor.optional(),
}).refine(
  (value) =>
    value.from === undefined ||
    value.to === undefined ||
    Date.parse(value.to) > Date.parse(value.from),
  {
    path: ['to'],
  },
);

export type LogQuery = z.infer<typeof LogQuery>;

export const LogPage = z.object({
  entries: z.array(LogEntry),
  next: LogCursor.nullable(),
});

export type LogPage = z.infer<typeof LogPage>;
