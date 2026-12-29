import { z } from 'zod';
import { IMEI, NamedId, paged, UtcTime } from './common.js';
import { AlarmRecord, PositionRecord, StatusRecord } from './device-record.js';
import { FittedDevice, ImeiInput, ObjectStatus } from './objects.js';

export const DEVICE_CHECK_FRAMES = 20;

export const DeviceCheckQuery = z.object({
  imei: ImeiInput,
});

export type DeviceCheckQuery = z.infer<typeof DeviceCheckQuery>;

export const TrackerRequest = z.object({
  v: z.literal(1),
  imei: IMEI,
});

export type TrackerRequest = z.infer<typeof TrackerRequest>;

export const TrackerFrame = z.object({
  receivedAt: UtcTime,
  hex: z.string(),
  cut: z.boolean(),
  kind: z.enum(['login', 'record', 'answer', 'ignored', 'rejected']),
  record: z
    .discriminatedUnion('kind', [PositionRecord, AlarmRecord, StatusRecord])
    .nullable(),
  detail: z.string().nullable(),
});

export type TrackerFrame = z.infer<typeof TrackerFrame>;

export const TrackerCheck = z.object({
  v: z.literal(1),
  startedAt: UtcTime,
  connection: z
    .object({
      address: z.string(),
      port: z.int(),
      since: UtcTime,
    })
    .nullable(),
  loginAt: UtcTime.nullable(),
  heartbeatAt: UtcTime.nullable(),
  dataAt: UtcTime.nullable(),
  frames: z.array(TrackerFrame).max(DEVICE_CHECK_FRAMES),
});

export type TrackerCheck = z.infer<typeof TrackerCheck>;

export const UnknownDevice = z.object({
  imei: IMEI,
  port: z.int(),
  address: z.string().nullable(),
  attempts: z.int().min(1),
  firstSeenAt: UtcTime,
  lastSeenAt: UtcTime,
});

export type UnknownDevice = z.infer<typeof UnknownDevice>;

export const UnknownDevicePage = paged(UnknownDevice);

export type UnknownDevicePage = z.infer<typeof UnknownDevicePage>;

export const DeviceCheck = z.object({
  imei: IMEI,
  object: z
    .object({
      id: z.string(),
      name: z.string(),
      plate: z.string().nullable(),
      client: NamedId,
      status: ObjectStatus,
      expired: z.boolean(),
      device: FittedDevice,
      port: z.int(),
    })
    .nullable(),
  lastSeenAt: UtcTime.nullable(),
  position: z
    .object({
      time: UtcTime,
      receivedAt: UtcTime,
      lat: z.number(),
      lon: z.number(),
      speedKmh: z.number().min(0),
      gpsFixed: z.boolean(),
    })
    .nullable(),
  tracker: TrackerCheck.nullable(),
  attempts: z.array(UnknownDevice),
});

export type DeviceCheck = z.infer<typeof DeviceCheck>;
