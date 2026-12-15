import type { FieldValues } from 'react-hook-form';

export interface LocationPrayerFormValues extends FieldValues {
  country: string;
  city: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
}
