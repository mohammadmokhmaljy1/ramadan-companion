import { BellRing, Info, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Skeleton } from '@/shared/ui/skeleton';

import { useAdminReminderTypes } from '@/features/admin/reminder-types/hooks/useAdminReminderTypes';
import { useCreateAdminReminderType } from '@/features/admin/reminder-types/hooks/useCreateAdminReminderType';
import { useUpdateAdminReminderType } from '@/features/admin/reminder-types/hooks/useUpdateAdminReminderType';
import { ReminderTypeFormDialog } from '@/features/admin/reminder-types/components/ReminderTypeFormDialog';
import type {
  AdminReminderType,
  CreateAdminReminderTypePayload,
  UpdateAdminReminderTypePayload,
} from '@/features/admin/reminder-types/types';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Button } from '@/shared/ui/button';
import { Switch } from '@/shared/ui/switch';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

interface ToggleTarget {
  reminderType: AdminReminderType;
  isActive: boolean;
}

export default function AdminRemindersPage() {
  const { t } = useTranslation();
  const translate = (key: string): string => t(key as never) as string;

  const reminderTypesQuery = useAdminReminderTypes();
  const createMutation = useCreateAdminReminderType();
  const updateMutation = useUpdateAdminReminderType();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedReminderType, setSelectedReminderType] = useState<AdminReminderType | null>(null);
  const [toggleTarget, setToggleTarget] = useState<ToggleTarget | null>(null);

  const reminderTypes = reminderTypesQuery.data ?? [];
  const isOnline = useOnlineStatus();

  const openCreateDialog = () => {
    setSelectedReminderType(null);
    setIsFormOpen(true);
  };

  const openEditDialog = (reminderType: AdminReminderType) => {
    setSelectedReminderType(reminderType);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (
    payload: CreateAdminReminderTypePayload | UpdateAdminReminderTypePayload,
  ) => {
    if (selectedReminderType) {
      await updateMutation.mutateAsync({
        id: selectedReminderType.id,
        payload: payload as UpdateAdminReminderTypePayload,
      });

      toast.success(translate('admin.reminderTypes.messages.updated'));
      return;
    }

    if (!('code' in payload)) {
      throw new Error(translate('admin.reminderTypes.errors.saveFailed'));
    }

    await createMutation.mutateAsync(payload);
    toast.success(translate('admin.reminderTypes.messages.created'));
  };

  const handleToggle = async () => {
    if (!toggleTarget || !isOnline) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: toggleTarget.reminderType.id,
        payload: { isActive: toggleTarget.isActive },
      });

      toast.success(
        translate(
          toggleTarget.isActive
            ? 'admin.reminderTypes.messages.activated'
            : 'admin.reminderTypes.messages.deactivated',
        ),
      );

      setToggleTarget(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : translate('admin.reminderTypes.errors.saveFailed'),
      );
    }
  };

  const renderSwitch = (reminderType: AdminReminderType) => (
    <Switch
      checked={reminderType.isActive}
      disabled={updateMutation.isPending || !isOnline}
      onCheckedChange={(checked) =>
        setToggleTarget({
          reminderType,
          isActive: checked,
        })
      }
      aria-label={translate('admin.reminderTypes.toggleLabel').replace(
        '{{name}}',
        reminderType.nameAr,
      )}
    />
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-foreground text-2xl font-bold">
            {translate('admin.reminderTypes.title')}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            {translate('admin.reminderTypes.description')}
          </p>
        </div>

        <Button
          onClick={openCreateDialog}
          className="bg-gold-500 hover:bg-gold-400 shrink-0 rounded-xl px-5 font-semibold text-[#1b1403]"
        >
          <Plus className="size-4" />
          {translate('admin.reminderTypes.add')}
        </Button>
      </div>

      {reminderTypesQuery.isPending ? (
        <>
          {/* Desktop: Table Skeleton */}
          <div
            className="border-border-subtle bg-surface-card hidden overflow-hidden rounded-xl border md:block"
            aria-busy="true"
            aria-label={translate('common.loading')}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-border-subtle bg-surface-raised/60 border-b">
                    {['code', 'nameAr', 'nameEn', 'defaultMinutesBefore', 'status', 'actions'].map(
                      (key) => (
                        <th key={key} className="px-5 py-3.5 text-start">
                          <span className="text-muted-foreground font-medium">
                            {translate(`admin.reminderTypes.${key}`)}
                          </span>
                        </th>
                      ),
                    )}
                  </tr>
                </thead>

                <tbody className="divide-border-subtle divide-y">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <tr key={index}>
                      <td className="px-5 py-4">
                        <Skeleton className="h-4 w-24 bg-[#aeb8b3]/40" />
                      </td>

                      <td className="px-5 py-4">
                        <Skeleton className="ms-auto h-4 w-28 bg-[#aeb8b3]/40" />
                      </td>

                      <td className="px-5 py-4">
                        <Skeleton className="h-4 w-24 bg-[#aeb8b3]/40" />
                      </td>

                      <td className="px-5 py-4">
                        <Skeleton className="h-4 w-16 bg-[#aeb8b3]/40" />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center">
                          <Skeleton className="h-5 w-10 rounded-full bg-[#aeb8b3]/40" />
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <Skeleton className="size-8 rounded-md bg-[#aeb8b3]/40" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile: Cards Skeleton */}
          <div
            className="space-y-3 md:hidden"
            aria-busy="true"
            aria-label={translate('common.loading')}
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="border-border-subtle bg-surface-card rounded-xl border p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="h-3 w-20" />
                    </div>

                    <div className="flex items-center gap-2">
                      <Skeleton className="h-3.5 w-24" />
                      <Skeleton className="h-3.5 w-12" />
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-center gap-3">
                    <Skeleton className="h-5 w-10 rounded-full" />
                    <Skeleton className="size-9 rounded-md" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : reminderTypesQuery.isError ? (
        <div className="border-border-subtle bg-surface-card rounded-xl border p-8 text-center">
          <p className="text-destructive text-sm">
            {translate('admin.reminderTypes.errors.loadFailed')}
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => void reminderTypesQuery.refetch()}
          >
            {translate('common.retry')}
          </Button>
        </div>
      ) : reminderTypes.length === 0 ? (
        <div className="border-border-subtle bg-surface-card rounded-xl border p-10 text-center">
          <BellRing className="text-muted-foreground mx-auto size-10" />
          <p className="text-foreground mt-4 font-medium">
            {translate('admin.reminderTypes.empty.title')}
          </p>
          <p className="text-muted-foreground mt-2 text-sm">
            {translate('admin.reminderTypes.empty.description')}
          </p>
          <Button
            onClick={openCreateDialog}
            className="bg-gold-500 hover:bg-gold-400 mt-5 rounded-xl px-5 font-semibold text-[#1b1403]"
          >
            <Plus className="size-4" />
            {translate('admin.reminderTypes.add')}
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
                      {translate('admin.reminderTypes.code')}
                    </th>
                    <th className="px-5 py-3.5 text-start font-medium">
                      {translate('admin.reminderTypes.nameAr')}
                    </th>
                    <th className="px-5 py-3.5 text-start font-medium">
                      {translate('admin.reminderTypes.nameEn')}
                    </th>
                    <th className="px-5 py-3.5 text-start font-medium">
                      {translate('admin.reminderTypes.defaultMinutesBefore')}
                    </th>
                    <th className="px-5 py-3.5 text-center font-medium">
                      {translate('admin.reminderTypes.status')}
                    </th>
                    <th className="px-5 py-3.5 text-end font-medium">
                      {translate('admin.reminderTypes.actions')}
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-border-subtle divide-y">
                  {reminderTypes.map((reminderType) => (
                    <tr
                      key={reminderType.id}
                      className="hover:bg-surface-hover/50 transition-colors"
                    >
                      <td className="text-foreground px-5 py-4 font-mono font-semibold" dir="ltr">
                        {reminderType.code}
                      </td>

                      <td className="text-foreground px-5 py-4 font-medium" dir="rtl">
                        {reminderType.nameAr}
                      </td>

                      <td className="text-muted-foreground px-5 py-4" dir="ltr">
                        {reminderType.nameEn}
                      </td>

                      <td className="text-foreground px-5 py-4">
                        {translate('admin.reminderTypes.minutesValue').replace(
                          '{{minutes}}',
                          String(reminderType.defaultMinutesBefore),
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center">
                          {renderSwitch(reminderType)}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={translate('admin.reminderTypes.edit')}
                            onClick={() => openEditDialog(reminderType)}
                            className="text-muted-foreground hover:text-foreground hover:bg-surface-raised size-8"
                          >
                            <Pencil className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile: Cards */}
          <div className="space-y-3 md:hidden">
            {reminderTypes.map((reminderType) => (
              <div
                key={reminderType.id}
                className="border-border-subtle bg-surface-card rounded-xl border p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="space-y-1">
                      <p className="text-foreground font-semibold" dir="rtl">
                        {reminderType.nameAr}
                      </p>
                      <p className="text-muted-foreground text-sm" dir="ltr">
                        {reminderType.nameEn}
                      </p>
                      <p className="text-muted-foreground font-mono text-xs" dir="ltr">
                        {reminderType.code}
                      </p>
                    </div>

                    <p className="text-muted-foreground text-sm">
                      {translate('admin.reminderTypes.defaultMinutesBefore')}:{' '}
                      <span className="text-foreground font-medium">
                        {translate('admin.reminderTypes.minutesValue').replace(
                          '{{minutes}}',
                          String(reminderType.defaultMinutesBefore),
                        )}
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-center gap-3">
                    {renderSwitch(reminderType)}

                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={translate('admin.reminderTypes.edit')}
                      onClick={() => openEditDialog(reminderType)}
                      className="text-muted-foreground hover:text-foreground hover:bg-surface-raised size-9"
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="border-border-subtle bg-surface-card text-muted-foreground flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-6 sm:items-center">
        <Info className="text-gold-400 mt-0.5 size-4 shrink-0 sm:mt-0" />
        <p>{translate('admin.reminderTypes.newUsersOnly')}</p>
      </div>

      <ReminderTypeFormDialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);

          if (!open) {
            setSelectedReminderType(null);
          }
        }}
        reminderType={selectedReminderType}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={toggleTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setToggleTarget(null);
          }
        }}
        title={translate('admin.reminderTypes.toggleConfirm.title')}
        description={translate('admin.reminderTypes.toggleConfirm.description')
          .replace('{{name}}', toggleTarget?.reminderType.nameAr ?? '')
          .replace(
            '{{action}}',
            translate(
              toggleTarget?.isActive
                ? 'admin.reminderTypes.toggleConfirm.activate'
                : 'admin.reminderTypes.toggleConfirm.deactivate',
            ),
          )}
        confirmLabel={translate('admin.reminderTypes.toggleConfirm.confirm')}
        cancelLabel={translate('common.cancel')}
        onConfirm={() => {
          void handleToggle();
        }}
        isPending={updateMutation.isPending}
        isConfirmDisabled={!isOnline}
      />
    </div>
  );
}
