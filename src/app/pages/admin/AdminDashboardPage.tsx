import { Activity, BookOpenCheck, UserPlus, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useAdminDashboard } from '@/features/admin/dashboard/hooks/useAdminDashboard';
import { CurrentSeasonCard } from '@/features/admin/dashboard/components/CurrentSeasonCard';
import { SignupsChart } from '@/features/admin/dashboard/components/SignupsChart';
import { ErrorState } from '@/shared/components/ErrorState';
import { StatCard } from '@/shared/components/StatCard';
import { getErrorMessage } from '@/shared/lib/get-error-message';

export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const dashboardQuery = useAdminDashboard();
  const { data, isPending, isError, error } = dashboardQuery;
  const retryDashboard: () => Promise<unknown> = dashboardQuery.refetch;

  if (isPending) {
    return (
      <div className="space-y-6">
        <div className="bg-muted h-8 w-48 animate-pulse rounded" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="bg-muted h-32 animate-pulse rounded-xl" />
          ))}
        </div>
        <div className="bg-muted h-40 animate-pulse rounded-xl" />
        <div className="bg-muted h-80 animate-pulse rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title={t('admin.loadError')}
        description={getErrorMessage(error, (key) => t(key as never))}
        onRetry={() => void retryDashboard()}
      />
    );
  }

  if (!data) {
    return (
      <ErrorState
        title={t('errors.serverErrorTitle')}
        description={t('errors.serverErrorDescription')}
        onRetry={() => void retryDashboard()}
      />
    );
  }

  const duasProgress = data.duasTotal > 0 ? (data.duasFilled / data.duasTotal) * 100 : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-foreground text-2xl font-bold">{t('admin.title')}</h1>

      <section aria-label={t('admin.statistics')} className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatCard icon={Users} label={t('admin.usersTotal')} value={data.usersTotal} />

        <StatCard
          icon={UserPlus}
          label={t('admin.newUsersThisWeek')}
          value={data.newUsersThisWeek}
        />

        <StatCard
          icon={Activity}
          label={t('admin.activeUsersToday')}
          value={data.activeUsersToday}
        />

        <StatCard
          icon={BookOpenCheck}
          label={t('admin.duasFilled')}
          value={`${data.duasFilled}/${data.duasTotal}`}
          progress={duasProgress}
        />
      </section>

      <CurrentSeasonCard season={data.currentSeason} />

      <SignupsChart data={data.signupsByDay} />
    </div>
  );
}
