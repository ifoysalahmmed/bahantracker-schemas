import { z } from 'zod';
import { DateOnly, Id, IMEI, UtcTime } from './common.js';
import { AlarmType, Latitude, Longitude } from './history.js';
import { KmPerLitre } from './vehicles.js';

export const ReportName = z.enum([
  'general_information',
  'mileage_daily',
  'travel_sheet',
  'overspeeds',
  'object_information',
  'events',
  'offline',
  'zone_visits',
]);

export type ReportName = z.infer<typeof ReportName>;

export const REPORT_NAMES = ReportName.options;

export const REPORT_MAX_DAYS = 31;

export const REPORT_MAX_ROWS = 20_000;

export const REPORT_MAX_OBJECTS = 1000;

export const ReportList = z.object({
  reports: z.array(ReportName),
});

export type ReportList = z.infer<typeof ReportList>;

const dayCount = (from: string, to: string): number =>
  (Date.parse(to) - Date.parse(from)) / (24 * 60 * 60 * 1000) + 1;

export const ObjectsReportRequest = z.object({
  objectIds: z.array(Id).min(1).max(REPORT_MAX_OBJECTS),
});

export type ObjectsReportRequest = z.infer<typeof ObjectsReportRequest>;

export const RangeReportRequest = ObjectsReportRequest.extend({
  from: DateOnly,
  to: DateOnly,
})
  .refine((value) => value.to >= value.from, {
    path: ['to'],
  })
  .refine((value) => dayCount(value.from, value.to) <= REPORT_MAX_DAYS, {
    path: ['to'],
  });

export type RangeReportRequest = z.infer<typeof RangeReportRequest>;

export const ReportPlace = z.object({
  lat: Latitude,
  lon: Longitude,
  address: z.string().nullable(),
});

export type ReportPlace = z.infer<typeof ReportPlace>;

export const ReportObject = z.object({
  objectId: z.string(),
  name: z.string(),
  plate: z.string().nullable(),
  driverName: z.string().nullable(),
  kmPerLitre: KmPerLitre.nullable(),
});

export type ReportObject = z.infer<typeof ReportObject>;

export const GeneralInformationRow = ReportObject.extend({
  firstStart: UtcTime.nullable(),
  lastEnd: UtcTime.nullable(),
  distanceM: z.number().min(0),
  drivingS: z.int().min(0),
  idleS: z.int().min(0),
  stopS: z.int().min(0),
  stopCount: z.int().min(0),
  topSpeedKmh: z.number().min(0),
  overspeedCount: z.int().min(0),
  odometerM: z.number().min(0),
});

export type GeneralInformationRow = z.infer<typeof GeneralInformationRow>;

export const GeneralInformationReport = z.object({
  rows: z.array(GeneralInformationRow),
});

export type GeneralInformationReport = z.infer<
  typeof GeneralInformationReport
>;

export const MileageDay = z.object({
  date: DateOnly,
  firstStart: UtcTime.nullable(),
  lastEnd: UtcTime.nullable(),
  distanceM: z.number().min(0),
  drivingS: z.int().min(0),
  idleS: z.int().min(0),
});

export type MileageDay = z.infer<typeof MileageDay>;

export const MileageObject = ReportObject.extend({
  days: z.array(MileageDay),
});

export type MileageObject = z.infer<typeof MileageObject>;

export const MileageDailyReport = z.object({
  objects: z.array(MileageObject),
});

export type MileageDailyReport = z.infer<typeof MileageDailyReport>;

export const TravelTrip = z.object({
  start: UtcTime,
  startPlace: ReportPlace,
  startOdometerM: z.number().min(0).nullable(),
  end: UtcTime.nullable(),
  endPlace: ReportPlace.nullable(),
  distanceM: z.number().min(0),
});

export type TravelTrip = z.infer<typeof TravelTrip>;

export const TravelSheetObject = ReportObject.extend({
  trips: z.array(TravelTrip),
});

export type TravelSheetObject = z.infer<typeof TravelSheetObject>;

export const TravelSheetReport = z.object({
  objects: z.array(TravelSheetObject),
});

export type TravelSheetReport = z.infer<typeof TravelSheetReport>;

export const OverspeedEpisode = z.object({
  start: UtcTime,
  end: UtcTime.nullable(),
  topSpeedKmh: z.number().min(0),
  averageSpeedKmh: z.number().min(0).nullable(),
  place: ReportPlace,
});

export type OverspeedEpisode = z.infer<typeof OverspeedEpisode>;

export const OverspeedsObject = ReportObject.extend({
  episodes: z.array(OverspeedEpisode),
});

export type OverspeedsObject = z.infer<typeof OverspeedsObject>;

export const OverspeedsReport = z.object({
  objects: z.array(OverspeedsObject),
});

export type OverspeedsReport = z.infer<typeof OverspeedsReport>;

export const ObjectInformationRow = z.object({
  objectId: z.string(),
  name: z.string(),
  imei: IMEI.nullable(),
  inactiveDate: DateOnly,
  plate: z.string().nullable(),
  odometerM: z.number().min(0),
  driverName: z.string().nullable(),
  trackerModel: z.string().nullable(),
});

export type ObjectInformationRow = z.infer<typeof ObjectInformationRow>;

export const ObjectInformationReport = z.object({
  rows: z.array(ObjectInformationRow),
});

export type ObjectInformationReport = z.infer<typeof ObjectInformationReport>;

export const ReportEvent = z.object({
  type: AlarmType,
  time: UtcTime,
  place: ReportPlace,
});

export type ReportEvent = z.infer<typeof ReportEvent>;

export const EventsObject = ReportObject.extend({
  events: z.array(ReportEvent),
});

export type EventsObject = z.infer<typeof EventsObject>;

export const EventsReport = z.object({
  objects: z.array(EventsObject),
});

export type EventsReport = z.infer<typeof EventsReport>;

export const OfflineRow = z.object({
  objectId: z.string(),
  name: z.string(),
  plate: z.string().nullable(),
  imei: IMEI.nullable(),
  inactiveDate: DateOnly,
  odometerM: z.number().min(0),
  lastSeen: UtcTime.nullable(),
  offlineS: z.int().min(0).nullable(),
  lastPlace: ReportPlace.nullable(),
  driverName: z.string().nullable(),
});

export type OfflineRow = z.infer<typeof OfflineRow>;

export const OfflineReport = z.object({
  rows: z.array(OfflineRow),
});

export type OfflineReport = z.infer<typeof OfflineReport>;

export const ZoneVisitRow = z.object({
  enter: UtcTime,
  exit: UtcTime.nullable(),
  zoneName: z.string(),
  place: ReportPlace,
});

export type ZoneVisitRow = z.infer<typeof ZoneVisitRow>;

export const ZoneVisitsObject = ReportObject.extend({
  visits: z.array(ZoneVisitRow),
});

export type ZoneVisitsObject = z.infer<typeof ZoneVisitsObject>;

export const ZoneVisitsReport = z.object({
  objects: z.array(ZoneVisitsObject),
  now: UtcTime,
});

export type ZoneVisitsReport = z.infer<typeof ZoneVisitsReport>;
