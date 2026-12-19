import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { BookOpen, CalendarCheck, CheckCircle2, Clock3, Target, UserRound, X } from 'lucide-react';

import { getCalculationMethods } from '@/features/onboarding/api';
import { useAdminUserDetails } from '@/features/admin/users/hooks/useAdminUsers';

function formatDate(date: string, locale: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsedDate);
}

export default function AdminUserDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const userId = Number(id);
  const isArabic = i18n.language.startsWith('ar');
  const locale = isArabic ? 'ar' : 'en';

  const userQuery = useAdminUserDetails(userId);

  const calculationMethodsQuery = useQuery({
    queryKey: ['calculation-methods'],
    queryFn: getCalculationMethods,
  });

  const user = userQuery.data;

  const calculationMethodName =
    calculationMethodsQuery.data?.find((method) => method.id === user?.calculationMethod)?.name ??
    '—';

  const cityAndCountry = user ? [user.city, user.country].filter(Boolean).join(', ') || '—' : '—';

  const hijriAdjustmentLabel =
    user?.hijriAdjustment === -1
      ? t('admin.users.columns.hijriAdjustmentMinus')
      : user?.hijriAdjustment === 1
        ? t('admin.users.columns.hijriAdjustmentPlus')
        : t('admin.users.columns.hijriAdjustmentNone');

  const activityCards = [
    {
      label: t('admin.users.pagesRead'),
      value: user?.stats.pagesRead ?? 0,
      icon: BookOpen,
    },
    {
      label: t('admin.users.fastingDays'),
      value: user?.stats.fastingDays ?? 0,
      icon: CalendarCheck,
    },
    {
      label: t('admin.users.goals'),
      value: user?.stats.goals ?? 0,
      icon: Target,
    },
  ];

  const handleClose = () => navigate(-1);

  const drawerPositionClass = isArabic
    ? 'left-0 border-r border-[#1f3e34]'
    : 'right-0 border-l border-[#1f3e34]';

  if (!Number.isInteger(userId) || userId <= 0) {
    return (
      <div className="fixed inset-0 z-50">
        <div
          className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
          onClick={handleClose}
          aria-hidden="true"
        />
        <aside
          className={`fixed inset-y-0 z-50 flex w-full flex-col bg-[#0d261f] text-[#eef6f2] shadow-2xl sm:w-[430px] ${drawerPositionClass}`}
        >
          <div className="flex items-center justify-between border-b border-[#19382f] px-6 py-5">
            <h1 className="text-lg font-bold">{t('admin.users.columns.detailsTitle')}</h1>
            <button
              type="button"
              onClick={handleClose}
              aria-label={t('admin.users.columns.back')}
              className="rounded-lg p-1.5 text-[#8faea3] transition-colors hover:bg-[#17392f] hover:text-[#eef6f2]"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="p-6 text-sm text-[#8faea3]">{t('admin.users.columns.notFound')}</div>
        </aside>
      </div>
    );
  }

  const initials = user
    ? user.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase()
    : '';

  const infoRows = user
    ? [
        {
          label: t('admin.users.columns.location'),
          value: cityAndCountry,
        },
        {
          label: t('admin.users.columns.calculationMethod'),
          value: calculationMethodName,
        },
        {
          label: t('admin.users.columns.preferredLanguage'),
          value:
            user.preferredLanguage === 'ar'
              ? t('admin.users.columns.arabic')
              : t('admin.users.columns.english'),
        },
        {
          label: t('admin.users.columns.hijriAdjustment'),
          value: hijriAdjustmentLabel,
        },
        {
          label: t('admin.users.columns.joined'),
          value: formatDate(user.createdAt, locale),
        },
      ]
    : [];

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Side Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t('admin.users.columns.detailsTitle')}
        className={`fixed inset-y-0 z-50 flex w-full flex-col bg-[#0d261f] text-[#eef6f2] shadow-[0_0_50px_rgba(0,0,0,0.65)] sm:w-[440px] ${drawerPositionClass}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5">
          <h1 className="text-xl font-bold tracking-tight text-[#edf5f1]">
            {t('admin.users.columns.detailsTitle')}
          </h1>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t('admin.users.columns.back')}
            className="rounded-lg p-1.5 text-[#8faea3] transition-colors hover:bg-[#17392f] hover:text-[#eef6f2]"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 [scrollbar-width:none] overflow-y-auto px-6 pb-8 [&::-webkit-scrollbar]:hidden">
          {userQuery.isPending ? (
            <div className="py-20 text-center text-sm text-[#8faea3]">{t('common.loading')}</div>
          ) : userQuery.isError || !user ? (
            <div className="rounded-2xl border border-[#1d3c33] bg-[#0a201a] p-6 text-center">
              <p className="font-medium text-[#eef6f2]">{t('admin.users.detailsLoadError')}</p>
              <button
                type="button"
                onClick={() => userQuery.refetch()}
                className="mt-3 text-sm font-medium text-[#34d399] hover:underline"
              >
                {t('common.retry')}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* User Summary Header */}
              <div className="flex items-center gap-4">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#7c5a1e]/70 bg-[#261f10] text-xl font-bold text-[#e5be67]">
                  {initials || <UserRound className="size-7" />}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className="truncate text-lg font-bold text-[#eef6f2]">{user.fullName}</h2>
                  <p className="truncate text-xs text-[#7d9c91]" dir="ltr">
                    {user.email}
                  </p>
                  <div className="pt-0.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        user.onboardingCompleted
                          ? 'border-[#256b4e]/70 bg-[#123d2c] text-[#52c48c]'
                          : 'border-[#7c5a1e]/70 bg-[#2d210d] text-[#e2a33b]'
                      }`}
                    >
                      {user.onboardingCompleted ? (
                        <CheckCircle2 className="size-3" />
                      ) : (
                        <Clock3 className="size-3" />
                      )}
                      {user.onboardingCompleted
                        ? t('admin.users.columns.onboardingCompleted')
                        : t('admin.users.columns.onboardingPending')}
                    </span>
                  </div>
                </div>
              </div>

              {/* User Information Card */}
              <section className="overflow-hidden rounded-2xl border border-[#1d3c33] bg-[#0a201a]">
                <div className="divide-y divide-[#17332a]">
                  {infoRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm"
                    >
                      <span className="shrink-0 text-xs text-[#7d9c91]">{row.label}</span>
                      <span className="text-end font-medium text-[#e6f0ec]">{row.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Activity Section */}
              <section className="space-y-3">
                <h3 className="text-sm font-medium text-[#96b3a8]">
                  {t('admin.users.columns.activityTitle')}
                </h3>

                <div className="grid grid-cols-3 gap-3">
                  {activityCards.map(({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="flex flex-col items-center justify-center rounded-xl border border-[#1c3b32] bg-[#0a201a] px-2 py-4 text-center"
                    >
                      <Icon className="mb-1.5 size-4 text-[#52c48c]" />
                      <p className="text-lg font-bold text-[#e5be67] tabular-nums">
                        {value.toLocaleString(locale)}
                      </p>
                      <p className="mt-1 line-clamp-1 text-[11px] text-[#7d9c91]">{label}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
