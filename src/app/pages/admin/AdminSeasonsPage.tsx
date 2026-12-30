import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { CalendarDays, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useAdminDashboard } from '@/features/admin/dashboard/hooks/useAdminDashboard';
import { useAdminSeasons } from '@/features/admin/seasons/hooks/useAdminSeasons';
import { useCreateAdminSeason } from '@/features/admin/seasons/hooks/useCreateAdminSeason';
import { useDeleteAdminSeason } from '@/features/admin/seasons/hooks/useDeleteAdminSeason';
import { useUpdateAdminSeason } from '@/features/admin/seasons/hooks/useUpdateAdminSeason';
import { SeasonFormDialog } from '@/features/admin/seasons/components/SeasonFormDialog';
import type { Season, SeasonPayload } from '@/features/admin/seasons/types';
import { ApiError } from '@/shared/api/api-error';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Button } from '@/shared/ui/button';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

function toLocalDate(value: string): Date {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number);

  return new Date(year, month - 1, day);
}

export default function AdminSeasonsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');
  const translate = (key: string): string => t(key as never) as string;
  const isOnline = useOnlineStatus();

  const seasonsQuery = useAdminSeasons();
  const dashboardQuery = useAdminDashboard();

  const createMutation = useCreateAdminSeason();
  const updateMutation = useUpdateAdminSeason();
  const deleteMutation = useDeleteAdminSeason();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState<Season | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Season | null>(null);

  const seasons = [...(seasonsQuery.data ?? [])].sort(
    (first, second) => second.hijriYear - first.hijriYear,
  );

  const activeSeasonId = dashboardQuery.data?.currentSeason?.id;

  const handleFormSubmit = async (payload: SeasonPayload) => {
    if (selectedSeason) {
      await updateMutation.mutateAsync({
        id: selectedSeason.id,
        payload,
      });

      toast.success(translate('admin.seasons.messages.updated'));
      return;
    }

    await createMutation.mutateAsync(payload);
    toast.success(translate('admin.seasons.messages.created'));
  };

  const handleDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);

      toast.success(translate('admin.seasons.messages.deleted'));
      setDeleteTarget(null);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'SEASON_HAS_DATA') {
        toast.error(translate('errors.seasonHasData'));
        setDeleteTarget(null);
        return;
      }

      toast.error(
        error instanceof Error ? error.message : translate('admin.seasons.errors.deleteFailed'),
      );
    }
  };

  const openCreateDialog = () => {
    setSelectedSeason(null);
    setIsFormOpen(true);
  };

  const openEditDialog = (season: Season) => {
    setSelectedSeason(season);
    setIsFormOpen(true);
  };

  const dateLocale = isArabic ? ar : enUS;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-foreground text-2xl font-bold">{translate('admin.seasons.title')}</h1>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            {translate('admin.seasons.description')}
          </p>
        </div>

        <Button
          onClick={openCreateDialog}
          className="bg-gold-500 hover:bg-gold-400 shrink-0 rounded-xl px-5 font-semibold text-[#1b1403]"
        >
          <Plus className="size-4" />
          {translate('admin.seasons.add')}
        </Button>
      </div>

      {seasonsQuery.isPending ? (
        <div className="border-border-subtle bg-surface-card text-muted-foreground rounded-xl border p-8 text-center">
          {translate('common.loading')}
        </div>
      ) : seasonsQuery.isError ? (
        <div className="border-border-subtle bg-surface-card rounded-xl border p-8 text-center">
          <p className="text-destructive text-sm">{translate('admin.seasons.errors.loadFailed')}</p>
          <Button variant="outline" className="mt-4" onClick={() => void seasonsQuery.refetch()}>
            {translate('common.retry')}
          </Button>
        </div>
      ) : seasons.length === 0 ? (
        <div className="border-border-subtle bg-surface-card rounded-xl border p-10 text-center">
          <CalendarDays className="text-muted-foreground mx-auto size-10" />
          <p className="text-foreground mt-4 font-medium">
            {translate('admin.seasons.empty.title')}
          </p>
          <p className="text-muted-foreground mt-2 text-sm">
            {translate('admin.seasons.empty.description')}
          </p>
          <Button
            onClick={openCreateDialog}
            className="bg-gold-500 hover:bg-gold-400 mt-5 rounded-xl px-5 font-semibold text-[#1b1403]"
          >
            <Plus className="size-4" />
            {translate('admin.seasons.add')}
          </Button>
        </div>
      ) : (
        <>
          {/* Desktop: Table */}
          <div className="border-border-subtle bg-surface-card hidden overflow-hidden rounded-xl border md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border-subtle bg-surface-raised/60 text-muted-foreground border-b">
                    <th className="px-5 py-3.5 text-start font-medium">
                      {translate('admin.seasons.season')}
                    </th>
                    <th className="px-5 py-3.5 text-start font-medium">
                      {translate('admin.seasons.startDate')}
                    </th>
                    <th className="px-5 py-3.5 text-start font-medium">
                      {translate('admin.seasons.daysCount')}
                    </th>
                    <th className="px-5 py-3.5 text-start font-medium">
                      {isArabic ? 'الحالة' : 'Status'}
                    </th>
                    <th className="px-5 py-3.5 text-end font-medium">
                      {isArabic ? 'إجراءات' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-border-subtle divide-y">
                  {seasons.map((season) => {
                    const isActive = season.id === activeSeasonId;

                    return (
                      <tr key={season.id} className="hover:bg-surface-hover/50 transition-colors">
                        <td className="text-foreground px-5 py-4 font-bold">
                          {translate('admin.seasons.season')} {season.hijriYear}
                        </td>

                        <td className="text-muted-foreground px-5 py-4" text-start>
                          {format(toLocalDate(season.startDate), 'd MMMM yyyy', {
                            locale: dateLocale,
                          })}
                        </td>

                        <td className="text-foreground px-5 py-4">{season.daysCount}</td>

                        <td className="px-5 py-4">
                          {isActive ? (
                            <span className="bg-success-700 text-success-500 inline-flex items-center rounded-full px-3 py-1 text-xs font-medium">
                              {translate('admin.seasons.active')}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={translate('admin.seasons.edit')}
                              onClick={() => openEditDialog(season)}
                              className="text-muted-foreground hover:text-foreground hover:bg-surface-raised size-8"
                            >
                              <Pencil className="size-4" />
                            </Button>

                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={translate('admin.seasons.delete')}
                              onClick={() => setDeleteTarget(season)}
                              className="text-destructive/80 hover:text-destructive hover:bg-danger-700/60 size-8"
                            >
                              <Trash2 className="size-4" />
                            </Button>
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
          <div className="space-y-3 md:hidden">
            {seasons.map((season) => {
              const isActive = season.id === activeSeasonId;

              return (
                <div
                  key={season.id}
                  className="border-border-subtle bg-surface-card rounded-xl border p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-foreground text-base font-bold">
                          {translate('admin.seasons.season')} {season.hijriYear}
                        </h2>

                        {isActive && (
                          <span className="bg-success-700 text-success-500 rounded-full px-2.5 py-0.5 text-xs font-medium">
                            {translate('admin.seasons.active')}
                          </span>
                        )}
                      </div>

                      <div className="text-muted-foreground flex flex-col gap-1.5 text-sm">
                        <span>
                          {translate('admin.seasons.startDate')}:{' '}
                          <span className="text-foreground">
                            {format(toLocalDate(season.startDate), 'd MMMM yyyy', {
                              locale: dateLocale,
                            })}
                          </span>
                        </span>

                        <span>
                          {translate('admin.seasons.daysCount')}:{' '}
                          <span className="text-foreground">{season.daysCount}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={translate('admin.seasons.edit')}
                        onClick={() => openEditDialog(season)}
                        className="text-muted-foreground hover:text-foreground hover:bg-surface-raised size-8"
                      >
                        <Pencil className="size-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={translate('admin.seasons.delete')}
                        onClick={() => setDeleteTarget(season)}
                        className="text-destructive/80 hover:text-destructive hover:bg-danger-700/60 size-8"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Info Note Banner */}
          <div className="border-border-subtle bg-surface-card text-muted-foreground flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-6 sm:items-center">
            <Info className="text-gold-400 mt-0.5 size-4 shrink-0 sm:mt-0" />
            <p>
              {isArabic
                ? 'يعتمد التطبيق على الموسم الحالي لحساب يوم رمضان (GetDayNumber) والأيام المتبقية للورد (GetRemainingDays).'
                : 'The app relies on the active season to calculate the Ramadan day (GetDayNumber) and remaining days (GetRemainingDays).'}
            </p>
          </div>
        </>
      )}

      <SeasonFormDialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);

          if (!open) {
            setSelectedSeason(null);
          }
        }}
        season={selectedSeason}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
          }
        }}
        title={translate('admin.seasons.deleteTitle')}
        description={translate('admin.seasons.deleteDescription')}
        confirmLabel={translate('admin.seasons.confirmDelete')}
        cancelLabel={translate('common.cancel')}
        onConfirm={() => {
          void handleDelete();
        }}
        isPending={deleteMutation.isPending}
        isConfirmDisabled={!isOnline}
      />
    </div>
  );
}
