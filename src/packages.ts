import { z } from 'zod';
import { Name } from './accounts.js';
import { Id, NamedId, UtcTime } from './common.js';
import { AlarmType } from './history.js';
import { ReportName } from './reports.js';

export const PackageFeature = z.enum([
  'dashboard',
  'history',
  'zones',
  'engine_lock',
]);

export type PackageFeature = z.infer<typeof PackageFeature>;

export const HistoryDays = z.literal([30, 90]);

export type HistoryDays = z.infer<typeof HistoryDays>;

export const Sold = z.object({
  features: z.array(PackageFeature),
  reports: z.array(ReportName),
  alarms: z.array(AlarmType),
});

export type Sold = z.infer<typeof Sold>;

export const VehicleSold = Sold.extend({
  historyDays: HistoryDays,
});

export type VehicleSold = z.infer<typeof VehicleSold>;

export const Package = VehicleSold.extend({
  id: z.string(),
  name: z.string(),
  isBasic: z.boolean(),
  clientCount: z.int().min(0),
  objectCount: z.int().min(0),
  createdAt: UtcTime,
});

export type Package = z.infer<typeof Package>;

export const Packages = z.array(Package);

export type Packages = z.infer<typeof Packages>;

export const PackageChoices = z.array(NamedId);

export type PackageChoices = z.infer<typeof PackageChoices>;

const noRepeats = (values: readonly string[]): boolean =>
  new Set(values).size === values.length;

export const PackageRequest = z
  .object({
    name: Name,
    features: z.array(PackageFeature).refine(noRepeats),
    reports: z.array(ReportName).refine(noRepeats),
    alarms: z.array(AlarmType).refine(noRepeats),
    historyDays: HistoryDays,
  })
  .refine(
    (value) =>
      value.features.includes('zones') ||
      !value.reports.includes('zone_visits'),
    {
      path: ['reports'],
    },
  )
  .refine(
    (value) =>
      value.features.includes('zones') ||
      !(value.alarms.includes('zone_in') || value.alarms.includes('zone_out')),
    {
      path: ['alarms'],
    },
  )
  .refine(
    (value) =>
      value.alarms.includes('overspeed') ||
      !value.reports.includes('overspeeds'),
    {
      path: ['reports'],
    },
  );

export type PackageRequest = z.infer<typeof PackageRequest>;

export const SetClientPackageRequest = z.object({
  packageId: Id,
});

export type SetClientPackageRequest = z.infer<typeof SetClientPackageRequest>;

export const SetObjectsPackageRequest = z.object({
  ids: z.array(Id).min(1).max(500).refine(noRepeats),
  packageId: Id,
});

export type SetObjectsPackageRequest = z.infer<typeof SetObjectsPackageRequest>;
