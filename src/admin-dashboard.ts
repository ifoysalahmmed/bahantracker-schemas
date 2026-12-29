import { z } from 'zod';
import type { ObjectsQuery } from './objects.js';

export const DashboardObjectCount = z.enum([
  'activeObjects',
  'expiringObjects',
  'expiredObjects',
  'onlineDevices',
  'offlineDevices',
  'neverConnectedDevices',
]);

export type DashboardObjectCount = z.infer<typeof DashboardObjectCount>;

export type DashboardObjectFilter = Pick<
  ObjectsQuery,
  'status' | 'expiry' | 'connection'
>;

export const DASHBOARD_OBJECT_FILTERS: Record<
  DashboardObjectCount,
  DashboardObjectFilter
> = {
  activeObjects: {
    status: 'active',
  },
  expiringObjects: {
    status: 'active',
    expiry: 'expiring',
  },
  expiredObjects: {
    status: 'active',
    expiry: 'expired',
  },
  onlineDevices: {
    connection: 'online',
  },
  offlineDevices: {
    connection: 'offline',
  },
  neverConnectedDevices: {
    connection: 'never',
  },
};

const Count = z.int().min(0);

export const AdminDashboard = z.object({
  clients: Count,
  activeObjects: Count,
  expiringObjects: Count,
  expiredObjects: Count,
  onlineDevices: Count,
  offlineDevices: Count,
  neverConnectedDevices: Count,
  unknownDevices: Count,
});

export type AdminDashboard = z.infer<typeof AdminDashboard>;
