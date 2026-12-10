import { z } from 'zod';

import i18n from '@/shared/i18n/i18n';

export const worshipSchema = z
  .object({
    fasted: z.boolean(),

    fastMissReasonId: z.number().int().positive().nullable(),

    congregationCount: z.number().int().min(0).max(5),

    tarawihRakats: z.number().int().min(0).max(20),

    qiyamRakats: z.number().int().min(0).max(20),

    nawafilRakats: z.number().int().min(0).max(20),

    morningAdhkar: z.boolean(),

    eveningAdhkar: z.boolean(),

    sadaqah: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.fasted && data.fastMissReasonId === null) {
      ctx.addIssue({
        code: 'custom',
        message: i18n.t('worship.validation.fastMissReasonRequired'),
        path: ['fastMissReasonId'],
      });
    }

    if (data.fasted && data.fastMissReasonId !== null) {
      ctx.addIssue({
        code: 'custom',
        message: i18n.t('worship.validation.fastMissReasonMustBeNull'),
        path: ['fastMissReasonId'],
      });
    }
  });

export type WorshipFormValues = z.infer<typeof worshipSchema>;
