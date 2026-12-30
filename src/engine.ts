import { z } from 'zod';
import { StaffRole } from './accounts.js';
import { Id, IMEI, UtcTime } from './common.js';

export const LOCK_MAX_SPEED_KMH = 10;

export const SPEED_VALID_S = 120;

export const CLOCK_AHEAD_S = 30;

export const SLOW_LATE_S = 30;

export const TRACKER_HEARD_S = 600;

export const LOCK_WAIT_S = 1800;

export const ENGINE_SEND_S = 5;

export const ENGINE_ANSWER_S = 20;

export const CommandSet = z.enum(['bw08', 'relay']);

export type CommandSet = z.infer<typeof CommandSet>;

export const EngineAction = z.enum(['lock', 'unlock']);

export type EngineAction = z.infer<typeof EngineAction>;

export const EngineCommandState = z.enum([
  'waiting',
  'sent',
  'done',
  'refused',
  'deferred',
  'unclear',
  'no_answer',
  'cancelled',
  'expired',
  'not_connected',
]);

export type EngineCommandState = z.infer<typeof EngineCommandState>;

export interface SpeedReading {
  kmh: number;
  time: number;
  receivedAt: number;
}

export interface EngineEvidence {
  speed: SpeedReading | null;
  fastAt: number | null;
  ignition: boolean | null;
  ignitionSeenOn: boolean;
  heardAt: number | null;
}

export type LockCheck = 'allowed' | 'moving' | 'unknown';

export const isFreshTime = (time: number, now: number): boolean =>
  now - time <= SPEED_VALID_S * 1000 && time - now <= CLOCK_AHEAD_S * 1000;

export const isPromptTime = (time: number, receivedAt: number): boolean =>
  receivedAt - time <= SLOW_LATE_S * 1000 &&
  time - receivedAt <= CLOCK_AHEAD_S * 1000;

export const checkLock = (evidence: EngineEvidence, now: number): LockCheck => {
  const { speed, fastAt, ignition, ignitionSeenOn, heardAt } = evidence;
  const fresh =
    speed !== null &&
    isFreshTime(speed.time, now) &&
    isFreshTime(speed.receivedAt, now);

  if (fresh && speed.kmh > LOCK_MAX_SPEED_KMH) {
    return 'moving';
  }

  const slow = fresh && isPromptTime(speed.time, speed.receivedAt);
  const fastLately = fastAt !== null && now - fastAt <= SPEED_VALID_S * 1000;

  if (
    fastLately &&
    !(slow && speed.receivedAt > fastAt && speed.time > fastAt)
  ) {
    return 'moving';
  }

  if (slow) {
    return 'allowed';
  }

  const connected =
    heardAt !== null &&
    now - heardAt <= TRACKER_HEARD_S * 1000 &&
    heardAt - now <= CLOCK_AHEAD_S * 1000;

  return ignition === false && ignitionSeenOn && connected
    ? 'allowed'
    : 'unknown';
};

export const EngineRequest = z.object({
  v: z.literal(1),
  id: Id,
  imei: IMEI,
  action: EngineAction,
  sendBefore: UtcTime,
  expiresAt: UtcTime.nullable(),
  ignitionSeenOn: z.boolean(),
});

export type EngineRequest = z.infer<typeof EngineRequest>;

export const EngineSendResult = z.enum([
  'written',
  'not_connected',
  'not_supported',
  'disabled',
  'moving',
  'speed_unknown',
  'too_late',
  'replaced',
  'busy',
]);

export type EngineSendResult = z.infer<typeof EngineSendResult>;

export const EngineReply = z.object({
  v: z.literal(1),
  id: Id,
  result: EngineSendResult,
});

export type EngineReply = z.infer<typeof EngineReply>;

export const EngineAnswerResult = EngineCommandState.extract([
  'done',
  'refused',
  'deferred',
  'unclear',
  'no_answer',
]);

export type EngineAnswerResult = z.infer<typeof EngineAnswerResult>;

export const EngineAnswer = z.object({
  v: z.literal(1),
  id: Id,
  result: EngineAnswerResult,
  answer: z.string().max(500).nullable(),
});

export type EngineAnswer = z.infer<typeof EngineAnswer>;

export const EngineUnavailable = z.enum([
  'disabled',
  'expired',
  'not_sold',
  'no_device',
  'not_supported',
  'no_relay',
]);

export type EngineUnavailable = z.infer<typeof EngineUnavailable>;

const commandFields = {
  id: z.string(),
  action: EngineAction,
  state: EngineCommandState,
  reason: z.string().nullable(),
  askedAt: UtcTime,
  expiresAt: UtcTime.nullable(),
  sentAt: UtcTime.nullable(),
  endedAt: UtcTime.nullable(),
  answer: z.string().nullable(),
};

export const EngineCommand = z.object({
  ...commandFields,
  askedBy: z.object({
    name: z.string(),
    support: z.boolean(),
  }),
});

export type EngineCommand = z.infer<typeof EngineCommand>;

export const EngineStatus = z.object({
  unavailable: EngineUnavailable.nullable(),
  canUnlock: z.boolean(),
  locked: z.boolean().nullable(),
  command: EngineCommand.nullable(),
});

export type EngineStatus = z.infer<typeof EngineStatus>;

export const AdminEngineCommand = z.object({
  ...commandFields,
  askedBy: z.object({
    id: z.string(),
    name: z.string(),
    role: z.union([StaffRole, z.enum(['client', 'user'])]),
  }),
});

export type AdminEngineCommand = z.infer<typeof AdminEngineCommand>;

export const AdminEngineStatus = EngineStatus.extend({
  command: AdminEngineCommand.nullable(),
});

export type AdminEngineStatus = z.infer<typeof AdminEngineStatus>;

export const EngineMessage = z.object({
  v: z.literal(1),
  objectId: z.string(),
  engine: EngineStatus,
});

export type EngineMessage = z.infer<typeof EngineMessage>;

export const EnginePasswordRequest = z.object({
  password: z.string().min(1).max(128),
});

export type EnginePasswordRequest = z.infer<typeof EnginePasswordRequest>;

export const EngineReason = z.string().trim().min(3).max(200);

export type EngineReason = z.infer<typeof EngineReason>;

export const EngineReasonRequest = z.object({
  reason: EngineReason,
});

export type EngineReasonRequest = z.infer<typeof EngineReasonRequest>;

export const CancelEngineRequest = z.object({
  commandId: Id,
});

export type CancelEngineRequest = z.infer<typeof CancelEngineRequest>;
