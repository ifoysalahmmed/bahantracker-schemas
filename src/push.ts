import { z } from 'zod';

export const PushPlatform = z.enum(['android']);

export type PushPlatform = z.infer<typeof PushPlatform>;

export const PushLanguage = z.enum(['bn', 'en']);

export type PushLanguage = z.infer<typeof PushLanguage>;

export const PushToken = z.string().regex(/^[\x21-\x7e]{1,4096}$/);

export type PushToken = z.infer<typeof PushToken>;

export const SavePushTokenRequest = z.object({
  token: PushToken,
  platform: PushPlatform,
  language: PushLanguage,
});

export type SavePushTokenRequest = z.infer<typeof SavePushTokenRequest>;

export const DeletePushTokenRequest = z.object({
  token: PushToken,
});

export type DeletePushTokenRequest = z.infer<typeof DeletePushTokenRequest>;
