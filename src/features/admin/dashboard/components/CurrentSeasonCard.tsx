import { CalendarDays, Clock3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import type { Season } from '@/features/today/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

type CurrentSeasonCardProps = {
  season: Season | null;
};

export function CurrentSeasonCard({ season }: CurrentSeasonCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('admin.currentSeason')}</CardTitle>
      </CardHeader>

      <CardContent>
        {season ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-gold-500 size-5" />
              <div>
                <p className="text-muted-foreground text-sm">{t('admin.hijriYear')}</p>
                <p className="font-semibold">{season.hijriYear} هـ</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CalendarDays className="text-gold-500 size-5" />
              <div>
                <p className="text-muted-foreground text-sm">{t('admin.startDate')}</p>
                <p className="font-semibold">{season.startDate}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock3 className="text-gold-500 size-5" />
              <div>
                <p className="text-muted-foreground text-sm">{t('admin.days')}</p>
                <p className="font-semibold">{season.daysCount}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <p className="text-muted-foreground text-sm">{t('admin.noActiveSeason')}</p>
            <Link
              to="/admin/seasons"
              className="text-primary text-sm font-semibold hover:underline"
            >
              {t('admin.createSeason')}
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
