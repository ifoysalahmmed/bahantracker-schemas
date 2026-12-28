import { z } from 'zod';
import { Role } from './accounts.js';

export const ActorRole = z.enum([
  ...Role.options,
  'manager',
  'employee',
  'driver',
]);

export type ActorRole = z.infer<typeof ActorRole>;

export const ActivityAction = z.enum([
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
  'client.delete',
  'client.account_cap_change',
  'client.package_change',
  'client.reseller_change',
  'client.login_as',
  'client.login_as_end',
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
  'package.create',
  'package.update',
  'package.delete',
  'zone.create',
  'zone.update',
  'zone.delete',
  'lead.contact',
  'lead.reopen',
]);

export type ActivityAction = z.infer<typeof ActivityAction>;

export const TargetType = z.enum([
  'account',
  'client',
  'lead',
  'object',
  'package',
  'zone',
]);

export type TargetType = z.infer<typeof TargetType>;
