import { z } from 'zod';
import { Email, Name, Phone } from './accounts.js';
import { NamedId, paged, PageQuery, UtcTime } from './common.js';
import { ObjectType } from './objects.js';

const hasNoNul = (value: string): boolean => !value.includes('\0');

export const LeadStatus = z.enum(['new', 'contacted']);

export type LeadStatus = z.infer<typeof LeadStatus>;

export const LeadAddress = z.string().trim().min(1).max(300).refine(hasNoNul);

export type LeadAddress = z.infer<typeof LeadAddress>;

export const LeadCompany = z.string().trim().min(1).max(100).refine(hasNoNul);

export type LeadCompany = z.infer<typeof LeadCompany>;

export const RegisterLeadRequest = z.object({
  name: Name.refine(hasNoNul),
  phone: Phone,
  email: Email.refine(hasNoNul).optional(),
  address: LeadAddress,
  company: LeadCompany.optional(),
  objectType: ObjectType,
});

export type RegisterLeadRequest = z.infer<typeof RegisterLeadRequest>;

export const Lead = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  address: z.string(),
  company: z.string().nullable(),
  objectType: ObjectType,
  status: LeadStatus,
  contactedBy: NamedId.nullable(),
  contactedAt: UtcTime.nullable(),
  registeredAt: UtcTime,
  createdAt: UtcTime,
});

export type Lead = z.infer<typeof Lead>;

export const LeadPage = paged(Lead);

export type LeadPage = z.infer<typeof LeadPage>;

export const LeadsQuery = PageQuery.extend({
  q: z.string().trim().max(100).optional(),
  status: LeadStatus.optional(),
});

export type LeadsQuery = z.infer<typeof LeadsQuery>;

export const NewLeadCount = z.object({
  count: z.int().min(0),
});

export type NewLeadCount = z.infer<typeof NewLeadCount>;
