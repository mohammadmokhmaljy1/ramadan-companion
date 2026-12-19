import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import type { AdminUser } from '../types';
import { SortableHeader } from './SortableHeader';

type Translate = (key: string) => string;

function formatRelativeTime(
  dateString: string | null,
  language: 'ar' | 'en',
  t: Translate,
): string {
  if (!dateString) {
    return t('admin.users.never');
  }

  const timestamp = new Date(dateString).getTime();

  if (Number.isNaN(timestamp)) {
    return t('admin.users.never');
  }

  const seconds = Math.round((timestamp - Date.now()) / 1000);
  const absoluteSeconds = Math.abs(seconds);

  const units: {
    unit: Intl.RelativeTimeFormatUnit;
    seconds: number;
  }[] = [
    { unit: 'year', seconds: 60 * 60 * 24 * 365 },
    { unit: 'month', seconds: 60 * 60 * 24 * 30 },
    { unit: 'week', seconds: 60 * 60 * 24 * 7 },
    { unit: 'day', seconds: 60 * 60 * 24 },
    { unit: 'hour', seconds: 60 * 60 },
    { unit: 'minute', seconds: 60 },
    { unit: 'second', seconds: 1 },
  ];

  const selectedUnit = units.find((item) => absoluteSeconds >= item.seconds) ?? {
    unit: 'second' as const,
    seconds: 1,
  };

  const value = Math.round(seconds / selectedUnit.seconds);

  return new Intl.RelativeTimeFormat(language, {
    numeric: 'auto',
  }).format(value, selectedUnit.unit);
}

function formatJoinedDate(dateString: string, language: 'ar' | 'en'): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat(language, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}

export function createAdminUserColumns(
  t: Translate,
  language: 'ar' | 'en',
): LegacyColumnDef<AdminUser>[] {
  const userColumnLabel =
    t('admin.users.columns.user') !== 'admin.users.columns.user'
      ? t('admin.users.columns.user')
      : language === 'ar'
        ? 'المستخدم'
        : t('admin.users.columns.name');

  return [
    {
      accessorKey: 'fullName',
      header: ({ column }) => <SortableHeader label={userColumnLabel} column={column} />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#7c5a1e]/60 bg-[#261f10] text-xs font-bold text-[#e5be67]">
            {getInitials(row.original.fullName) || '—'}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-medium text-[#eef6f2]">{row.original.fullName}</p>
            <p dir="ltr" className="mt-0.5 truncate text-xs text-[#7d9c91]">
              {row.original.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'location',
      accessorFn: (row) => `${row.city}, ${row.country}`,
      header: t('admin.users.columns.location'),
      cell: ({ row }) => (
        <span className="text-xs text-[#9cb8ad]">
          {row.original.city}, {row.original.country}
        </span>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'createdAt',
      header: ({ column }) => (
        <SortableHeader label={t('admin.users.columns.joined')} column={column} />
      ),
      cell: ({ row }) => (
        <span className="text-xs whitespace-nowrap text-[#9cb8ad]">
          {formatJoinedDate(row.original.createdAt, language)}
        </span>
      ),
    },
    {
      accessorKey: 'lastLoginAt',
      header: ({ column }) => (
        <SortableHeader label={t('admin.users.columns.lastLogin')} column={column} />
      ),
      cell: ({ row }) => (
        <span className="text-xs whitespace-nowrap text-[#7d9c91]">
          {formatRelativeTime(row.original.lastLoginAt, language, t)}
        </span>
      ),
    },
  ];
}
