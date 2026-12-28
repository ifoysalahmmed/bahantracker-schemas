import type { IMEI } from './common.js';

export const RECORDS_STREAM = 'DEVICE_RECORDS';

export const RECORDS_SUBJECTS = 'device.records.>';

export const recordSubject = (imei: IMEI): string => `device.records.${imei}`;

export const REGISTRY_CHANGED = 'registry.changed';

export const SETTINGS_CHANGED = 'settings.changed';

export const ZONES_CHANGED = 'zones.changed';

export const LIVE_SUBJECTS = 'live.>';

export const liveSubject = (clientId: string): string => `live.${clientId}`;

export const ALARM_SUBJECTS = 'alarms.>';

export const alarmSubject = (clientId: string): string => `alarms.${clientId}`;

export const ENGINE_REQUESTS = 'device.engine.requests';

export const ENGINE_ANSWERS = 'device.engine.answers';

export const TRACKER_REQUESTS = 'device.check.requests';

export const ENGINE_SUBJECTS = 'engine.>';

export const engineSubject = (clientId: string): string => `engine.${clientId}`;
