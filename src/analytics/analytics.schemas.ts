import { z } from 'zod';

export const periodSchema = z
  .object({
    from: z.iso.date().default('0001-01-01'),
    to: z.iso.date().default('9999-12-31'),
  })
  .refine(({ from, to }) => from <= to, 'Начало периода позже конца');

export type Period = z.infer<typeof periodSchema>;
