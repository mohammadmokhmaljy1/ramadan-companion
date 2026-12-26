import { useState } from 'react';
import { Pencil, Search, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { DuaFormDialog } from '@/features/admin/duas/components/DuaFormDialog';
import { useAdminDuas } from '@/features/admin/duas/hooks/useAdminDuas';
import { useUpdateAdminDua } from '@/features/admin/duas/hooks/useUpdateAdminDua';
import type { Dua, DuaPayload } from '@/features/admin/duas/types';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { ErrorState } from '@/shared/components/ErrorState';

export default function AdminDuasPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');
  const translate = (key: string): string => t(key as never) as string;

  const [search, setSearch] = useState('');
  const [selectedDua, setSelectedDua] = useState<Dua | null>(null);

  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const duasQuery = useAdminDuas(debouncedSearch);
  const updateMutation = useUpdateAdminDua();

  const duas = duasQuery.data ?? [];

  const openEditDialog = (dua: Dua) => {
    setSelectedDua(dua);
  };

  const handleFormSubmit = async (payload: DuaPayload) => {
    if (!selectedDua) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        ramadanDay: selectedDua.ramadanDay,
        payload,
      });

      toast.success(translate('admin.duas.messages.updated'));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : translate('admin.duas.errors.saveFailed'),
      );

      throw error;
    }
  };

  const renderDuaActions = (dua: Dua) => (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`${translate('admin.duas.edit')} ${dua.ramadanDay}`}
      onClick={() => openEditDialog(dua)}
      className="size-8 rounded-lg text-[#9ab8ad] transition-colors hover:bg-[#1a3c32] hover:text-[#e6c36a]"
    >
      <Pencil className="size-4" />
    </Button>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#edf5f1]">
          {translate('admin.duas.title')}
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-[#7d9c91]">
          {translate('admin.duas.description')}
        </p>
      </div>

      <div className="relative w-full sm:max-w-md">
        <Search
          className={`pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-[#6f8f84] ${
            isArabic ? 'right-3.5' : 'left-3.5'
          }`}
        />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={translate('admin.duas.searchPlaceholder')}
          aria-label={translate('admin.duas.searchPlaceholder')}
          className={`h-11 rounded-xl border-[#1d3c33] bg-[#0c241d] text-[#e9f2ee] placeholder:text-[#658479] focus-visible:border-[#2f9e73] focus-visible:ring-[#10b981]/20 ${
            isArabic ? 'pr-10' : 'pl-10'
          }`}
        />
      </div>

      {duasQuery.isPending ? (
        <div className="rounded-2xl border border-[#1c3a31] bg-[#0d261f] p-8 text-center text-[#8ca99e]">
          {translate('common.loading')}
        </div>
      ) : duasQuery.isError && !duasQuery.data ? (
        <ErrorState
          title={translate('errors.serverErrorTitle')}
          description={translate('admin.duas.errors.loadFailed')}
          onRetry={() => {
            void duasQuery.refetch();
          }}
        />
      ) : duas.length === 0 ? (
        <div className="rounded-2xl border border-[#1c3a31] bg-[#0d261f] p-10 text-center">
          <BookOpen className="mx-auto size-10 text-[#6e8d82]" />
          <p className="mt-4 font-medium text-[#e9f2ee]">{translate('admin.duas.empty.title')}</p>
          <p className="mt-2 text-sm text-[#7d9c91]">{translate('admin.duas.empty.description')}</p>
        </div>
      ) : (
        <>
          {duasQuery.isFetching && (
            <p className="text-xs text-[#7d9c91]" aria-live="polite">
              {translate('common.loading')}
            </p>
          )}

          {duasQuery.isError && (
            <p role="status" className="text-sm text-amber-300">
              {translate('admin.duas.errors.loadFailed')}
            </p>
          )}

          {/* Desktop: Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#1c3b32] bg-[#0d261f] shadow-[0_18px_45px_rgba(0,0,0,0.35)] md:block">
            <div className="max-h-[684px] [scrollbar-width:none] overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:hidden">
              <table className="w-full min-w-[850px] border-collapse text-sm">
                <thead className="sticky top-0 z-10">
                  <tr className="border-b border-[#1d3c33] bg-[#112e26] text-[#8faea3]">
                    <th className="w-24 px-5 py-3.5 text-start text-xs font-semibold">
                      {translate('admin.duas.day')}
                    </th>
                    <th className="px-5 py-3.5 text-start text-xs font-semibold">
                      {translate('admin.duas.textAr')}
                    </th>
                    <th className="px-5 py-3.5 text-start text-xs font-semibold">
                      {translate('admin.duas.textEn')}
                    </th>
                    <th className="w-32 px-5 py-3.5 text-center text-xs font-semibold">
                      {translate('admin.duas.status')}
                    </th>
                    <th className="w-24 px-5 py-3.5 text-center text-xs font-semibold">
                      {translate('admin.duas.actions')}
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#18352c]">
                  {duas.map((dua) => {
                    const isMissing = !dua.textAr.trim();

                    return (
                      <tr
                        key={dua.ramadanDay}
                        className="h-[72px] transition-colors hover:bg-[#13332a]/70"
                      >
                        <td className="px-5 py-3.5">
                          <span className="inline-flex h-7 min-w-10 items-center justify-center px-2.5 text-xs font-semibold text-[#d3e3dc] tabular-nums">
                            {dua.ramadanDay}
                          </span>
                        </td>

                        <td className="max-w-md px-5 py-3.5">
                          <p
                            className={`line-clamp-1 text-start leading-7 ${
                              isMissing
                                ? 'text-sm text-[#6f8f84]'
                                : 'text-base font-medium text-[#e0b44c]'
                            }`}
                            dir="rtl"
                          >
                            {dua.textAr.trim() || translate('admin.duas.notAdded')}
                          </p>
                        </td>

                        <td className="max-w-sm px-5 py-3.5">
                          <p
                            className="line-clamp-1 text-start text-xs leading-6 text-[#96b3a8]"
                            dir="ltr"
                          >
                            {dua.textEn.trim() || '—'}
                          </p>
                        </td>

                        <td className="px-5 py-3.5 text-center">
                          {isMissing ? (
                            <span className="inline-flex items-center rounded-full border border-[#6e4914]/70 bg-[#3a260c] px-3 py-1 text-xs font-medium text-[#e2a33b]">
                              {translate('admin.duas.missing')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-[#256b4e]/70 bg-[#123d2c] px-3 py-1 text-xs font-medium text-[#52c48c]">
                              {translate('admin.duas.completed')}
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-center">
                            {renderDuaActions(dua)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile: Cards */}
          <div className="max-h-[972px] [scrollbar-width:none] space-y-3 overflow-y-auto md:hidden [&::-webkit-scrollbar]:hidden">
            {duas.map((dua) => {
              const isMissing = !dua.textAr.trim();

              return (
                <div
                  key={dua.ramadanDay}
                  className="rounded-2xl border border-[#1c3b32] bg-[#0d261f] p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 min-w-11 shrink-0 items-center justify-center rounded-md border border-[#24473c] bg-[#133128] px-2 text-xs font-semibold text-[#d3e3dc] tabular-nums">
                      {dua.ramadanDay}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#e6f0ec]">
                          {translate('admin.duas.day')} {dua.ramadanDay}
                        </span>

                        {isMissing ? (
                          <span className="rounded-full border border-[#6e4914]/70 bg-[#3a260c] px-2.5 py-0.5 text-xs font-medium text-[#e2a33b]">
                            {translate('admin.duas.missing')}
                          </span>
                        ) : (
                          <span className="rounded-full border border-[#256b4e]/70 bg-[#123d2c] px-2.5 py-0.5 text-xs font-medium text-[#52c48c]">
                            {translate('admin.duas.completed')}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-medium text-[#7d9c91]">
                          {translate('admin.duas.textAr')}
                        </p>
                        <p
                          className={`text-sm leading-7 ${
                            isMissing ? 'text-[#6f8f84]' : 'font-medium text-[#e0b44c]'
                          }`}
                          dir="rtl"
                        >
                          {dua.textAr.trim() || translate('admin.duas.notAdded')}
                        </p>
                      </div>

                      <div className="space-y-1 border-t border-[#18352c] pt-2.5">
                        <p className="text-xs font-medium text-[#7d9c91]">
                          {translate('admin.duas.textEn')}
                        </p>
                        <p className="text-xs leading-6 text-[#96b3a8]" dir="ltr">
                          {dua.textEn.trim() || '—'}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">{renderDuaActions(dua)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {selectedDua && (
        <DuaFormDialog
          open
          dua={selectedDua}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedDua(null);
            }
          }}
          onSubmit={handleFormSubmit}
        />
      )}
    </div>
  );
}
