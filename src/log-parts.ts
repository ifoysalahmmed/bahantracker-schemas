import { z } from 'zod';

interface Range {
  from?: string | undefined;
  to?: string | undefined;
}

export const changed = <F extends z.ZodType, V extends z.ZodType>(
  field: F,
  value: V,
) =>
  z.object({
    field,
    old: value.nullable(),
    new: value.nullable(),
  });

export const listed = <F extends z.ZodType, V extends z.ZodType>(
  field: F,
  value: V,
) =>
  z.object({
    field,
    added: value,
    removed: value,
  });

export const inOrder = ({ from, to }: Range): boolean =>
  from === undefined || to === undefined || Date.parse(to) > Date.parse(from);
