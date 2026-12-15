import { z } from 'zod';

export const locationPrayerSchema = z.object({
  country: z.string().min(1),
  city: z.string().trim().min(1),
  calculationMethod: z.number().int().positive(),
  hijriAdjustment: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
});
