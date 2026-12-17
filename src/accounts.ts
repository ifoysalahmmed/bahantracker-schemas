import { z } from 'zod';

export const Role = z.enum([
  'super_user',
  'admin',
  'reseller',
  'installer',
  'client',
  'user',
]);

export type Role = z.infer<typeof Role>;

export const StaffRole = Role.extract([
  'super_user',
  'admin',
  'reseller',
  'installer',
]);

export type StaffRole = z.infer<typeof StaffRole>;

export const ClientRole = Role.extract(['client', 'user']);

export type ClientRole = z.infer<typeof ClientRole>;

export const ManagedStaffRole = StaffRole.exclude(['super_user']);

export type ManagedStaffRole = z.infer<typeof ManagedStaffRole>;

export const UserRight = z.enum(['reports', 'zones', 'vehicles', 'engine_lock']);

export type UserRight = z.infer<typeof UserRight>;

export const UserRights = z
  .array(UserRight)
  .refine((rights) => new Set(rights).size === rights.length);

export type UserRights = z.infer<typeof UserRights>;

export const RoleName = z.string().trim().min(1).max(40);

export type RoleName = z.infer<typeof RoleName>;

export const AccountStatus = z.enum(['active', 'disabled']);

export type AccountStatus = z.infer<typeof AccountStatus>;

export const Name = z.string().trim().min(1).max(100);

export type Name = z.infer<typeof Name>;

export const Phone = z
  .string()
  .overwrite((value) => value.replace(/[\s-]/g, ''))
  .regex(/^(?:\+?88)?01[3-9][0-9]{8}$/)
  .overwrite((value) => `+880${value.slice(-10)}`);

export type Phone = z.infer<typeof Phone>;

export const Username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9._-]{2,31}$/)
  .refine((value) => !/^[0-9]+$/.test(value))
  .refine((value) => !Phone.safeParse(value).success);

export type Username = z.infer<typeof Username>;

export const Email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);

export type Email = z.infer<typeof Email>;

export const Password = z.string().min(8).max(128);

export type Password = z.infer<typeof Password>;
