import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { getCoreRowModel, useLegacyTable } from '@tanstack/react-table/legacy';
import { Search } from 'lucide-react';

import { DataTable } from '@/shared/components/DataTable';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';

import { useAdminUsers } from '@/features/admin/users/hooks/useAdminUsers';
import { createAdminUserColumns } from '@/features/admin/users/components/adminUsersColumns';
import type { AdminUsersParams } from '@/features/admin/users/types';

type SortingState = Array<{
  id: string;
  desc: boolean;
}>;

const DEFAULT_SORT = '-createdAt';
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const PAGE_LIMITS = [10, 20, 50];

function parsePositiveInteger(value: string | null, fallback: number) {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export default function AdminUsersPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') ?? '';
  const sortParam = searchParams.get('sort') || DEFAULT_SORT;
  const page = parsePositiveInteger(searchParams.get('page'), DEFAULT_PAGE);

  const requestedLimit = parsePositiveInteger(searchParams.get('limit'), DEFAULT_LIMIT);
  const limit = PAGE_LIMITS.includes(requestedLimit) ? requestedLimit : DEFAULT_LIMIT;

  const [searchState, setSearchState] = useState({
    urlSearch,
    value: urlSearch,
  });

  const searchInput = searchState.urlSearch === urlSearch ? searchState.value : urlSearch;

  if (searchState.urlSearch !== urlSearch) {
    setSearchState({
      urlSearch,
      value: urlSearch,
    });
  }

  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const sorting = useMemo<SortingState>(() => {
    const desc = sortParam.startsWith('-');
    const id = desc ? sortParam.slice(1) : sortParam;

    return [{ id, desc }];
  }, [sortParam]);

  const language = i18n.language.startsWith('ar') ? 'ar' : 'en';
  const isArabic = language === 'ar';

  const params = useMemo<AdminUsersParams>(
    () => ({
      search: urlSearch || undefined,
      sort: sortParam,
      page,
      limit,
    }),
    [urlSearch, sortParam, page, limit],
  );

  const { data, isLoading, isFetching, isError, refetch } = useAdminUsers(params);

  const columns = useMemo(
    () => createAdminUserColumns((key) => String(t(key as never)), language),
    [t, language],
  );

  // Commit the debounced search term to the URL and reset pagination.
  useEffect(() => {
    if (debouncedSearch !== searchInput || debouncedSearch === urlSearch) {
      return;
    }

    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);

        if (debouncedSearch.trim()) {
          next.set('search', debouncedSearch.trim());
        } else {
          next.delete('search');
        }

        next.set('page', '1');
        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, searchInput, urlSearch, setSearchParams]);

  const updateUrl = (updates: Record<string, string>) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);

      Object.entries(updates).forEach(([key, value]) => {
        next.set(key, value);
      });

      return next;
    });
  };

  const table = useLegacyTable({
    data: data?.users ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    pageCount: data?.totalPages ?? 0,
    state: {
      sorting,
      pagination: {
        pageIndex: page - 1,
        pageSize: limit,
      },
    },
    onSortingChange: (updater) => {
      const nextSorting = typeof updater === 'function' ? updater(sorting) : updater;

      const firstSort = nextSorting[0];

      updateUrl({
        sort: firstSort ? `${firstSort.desc ? '-' : ''}${firstSort.id}` : DEFAULT_SORT,
        page: '1',
      });
    },
    onPaginationChange: (updater) => {
      const currentPagination = {
        pageIndex: page - 1,
        pageSize: limit,
      };

      const nextPagination = typeof updater === 'function' ? updater(currentPagination) : updater;

      updateUrl({
        page: String(nextPagination.pageIndex + 1),
        limit: String(nextPagination.pageSize),
      });
    },
  });

  const totalUsers = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#edf5f1]">
          {t('admin.users.title')}
        </h1>
        <p className="text-sm text-[#7d9c91]">{t('admin.users.description')}</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            className={`pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-[#6f8f84] ${
              isArabic ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <Input
            value={searchInput}
            onChange={(event) =>
              setSearchState({
                urlSearch,
                value: event.target.value,
              })
            }
            placeholder={t('admin.users.searchPlaceholder')}
            aria-label={t('admin.users.searchPlaceholder')}
            className={`h-11 rounded-xl border-[#1d3c33] bg-[#0c241d] text-[#e9f2ee] placeholder:text-[#658479] focus-visible:border-[#2f9e73] focus-visible:ring-[#10b981]/20 ${
              isArabic ? 'pr-10' : 'pl-10'
            }`}
          />
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="users-page-limit" className="text-sm whitespace-nowrap text-[#7d9c91]">
            {t('admin.users.rowsPerPage')}
          </label>

          <select
            id="users-page-limit"
            value={limit}
            onChange={(event) => {
              updateUrl({
                limit: event.target.value,
                page: '1',
              });
            }}
            className="h-10 rounded-xl border border-[#1d3c33] bg-[#0c241d] px-3.5 text-sm text-[#e9f2ee] transition-colors outline-none focus:border-[#2f9e73]"
          >
            {PAGE_LIMITS.map((value) => (
              <option key={value} value={value} className="bg-[#0d261f] text-[#e9f2ee]">
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 text-center">
          <p className="text-sm text-rose-400">{t('admin.users.loadError')}</p>

          <Button type="button" variant="outline" className="mt-4" onClick={() => void refetch()}>
            {t('common.retry')}
          </Button>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-[#1c3b32] bg-[#0d261f] shadow-[0_18px_45px_rgba(0,0,0,0.35)]">
            <DataTable
              table={table}
              isLoading={isLoading}
              loadingMessage={t('common.loading')}
              emptyMessage={urlSearch ? t('admin.users.noSearchResults') : t('admin.users.empty')}
              onRowClick={(user) => {
                const currentSearch = searchParams.toString();
                navigate(`/admin/users/${user.id}${currentSearch ? `?${currentSearch}` : ''}`);
              }}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#7d9c91]">
              {t('admin.users.paginationSummary', {
                total: totalUsers,
                page,
                totalPages,
              })}
              {isFetching && !isLoading ? ' · ' + t('common.loading') : ''}
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || isFetching}
                onClick={() => updateUrl({ page: String(page - 1) })}
                className="h-9 rounded-lg border-[#224238] bg-[#0e261f] px-4 text-[#c5d7d0] hover:bg-[#16362d] hover:text-white disabled:opacity-45"
              >
                {t('admin.users.previous')}
              </Button>

              <span className="min-w-16 text-center text-sm text-[#9ab8ad] tabular-nums">
                {page} / {Math.max(totalPages, 1)}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || isFetching || totalPages === 0}
                onClick={() => updateUrl({ page: String(page + 1) })}
                className="h-9 rounded-lg border-[#224238] bg-[#0e261f] px-4 text-[#c5d7d0] hover:bg-[#16362d] hover:text-white disabled:opacity-45"
              >
                {t('admin.users.next')}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
