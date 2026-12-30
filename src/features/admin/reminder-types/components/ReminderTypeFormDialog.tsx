import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { BellRing, Clock, Info } from 'lucide-react';
import { toast } from 'sonner';

import { ApiError } from '@/shared/api/api-error';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/ui/drawer';
import { Input } from '@/shared/ui/input';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

import type {
  AdminReminderType,
  CreateAdminReminderTypePayload,
  UpdateAdminReminderTypePayload,
} from '../types';

interface ReminderTypeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reminderType?: AdminReminderType | null;
  onSubmit: (
    payload: CreateAdminReminderTypePayload | UpdateAdminReminderTypePayload,
  ) => Promise<unknown>;
}

const reminderTypeSchema = z.object({
  code: z
    .string()
    .min(2, { message: 'admin.reminderTypes.errors.codeInvalid' })
    .max(20, { message: 'admin.reminderTypes.errors.codeInvalid' })
    .regex(/^[A-Z_]+$/, {
      message: 'admin.reminderTypes.errors.codeInvalid',
    }),
  nameAr: z.string().trim().min(1, {
    message: 'admin.reminderTypes.errors.nameArRequired',
  }),
  nameEn: z.string().trim().min(1, {
    message: 'admin.reminderTypes.errors.nameEnRequired',
  }),
  defaultMinutesBefore: z
    .number({ error: 'admin.reminderTypes.errors.minutesInvalid' })
    .int({ error: 'admin.reminderTypes.errors.minutesInvalid' })
    .min(0, { error: 'admin.reminderTypes.errors.minutesInvalid' })
    .max(180, { error: 'admin.reminderTypes.errors.minutesInvalid' }),
});

type ReminderTypeFormValues = z.infer<typeof reminderTypeSchema>;

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mediaQuery.matches);

    update();
    mediaQuery.addEventListener('change', update);

    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  return isMobile;
}

function ReminderTypeFormContent({
  reminderType,
  onOpenChange,
  onSubmit,
}: Omit<ReminderTypeFormDialogProps, 'open'>) {
  const { t } = useTranslation();
  const translate = (key: string): string => t(key as never) as string;
  const isOnline = useOnlineStatus();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<ReminderTypeFormValues | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<ReminderTypeFormValues>({
    resolver: zodResolver(reminderTypeSchema),
    defaultValues: {
      code: reminderType?.code ?? '',
      nameAr: reminderType?.nameAr ?? '',
      nameEn: reminderType?.nameEn ?? '',
      defaultMinutesBefore: reminderType?.defaultMinutesBefore ?? 10,
    },
  });

  async function handleSubmit(values: ReminderTypeFormValues) {
    if (!isOnline) {
      return;
    }

    setPendingValues(values);
    setConfirmOpen(true);
  }
  async function handleConfirm() {
    if (!pendingValues || !isOnline) {
      return;
    }

    setIsSaving(true);

    try {
      const payload: CreateAdminReminderTypePayload | UpdateAdminReminderTypePayload = reminderType
        ? {
            nameAr: pendingValues.nameAr,
            nameEn: pendingValues.nameEn,
            defaultMinutesBefore: pendingValues.defaultMinutesBefore,
          }
        : {
            code: pendingValues.code,
            nameAr: pendingValues.nameAr,
            nameEn: pendingValues.nameEn,
            defaultMinutesBefore: pendingValues.defaultMinutesBefore,
          };

      await onSubmit(payload);

      setConfirmOpen(false);
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CONFLICT') {
        form.setError('code', {
          type: 'server',
          message: 'admin.reminderTypes.errors.codeTaken',
        });

        setConfirmOpen(false);
        return;
      }

      toast.error(
        error instanceof Error ? error.message : translate('admin.reminderTypes.errors.saveFailed'),
      );

      setConfirmOpen(false);
    } finally {
      setIsSaving(false);
      setPendingValues(null);
    }
  }

  const codeError = form.formState.errors.code;
  const nameArError = form.formState.errors.nameAr;
  const nameEnError = form.formState.errors.nameEn;
  const minutesError = form.formState.errors.defaultMinutesBefore;

  const title = reminderType
    ? translate('admin.reminderTypes.form.editTitle')
    : translate('admin.reminderTypes.form.createTitle');

  const description = translate('admin.reminderTypes.form.description');

  const headerTitle = (
    <div className="flex items-center gap-3">
      <div className="bg-gold-900 text-gold-400 border-gold-700/30 flex size-10 shrink-0 items-center justify-center rounded-xl border">
        <BellRing className="size-5" />
      </div>
      <div className="min-w-0 text-start">
        <span className="block">{title}</span>
      </div>
    </div>
  );

  const content = (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5 pt-2">
      <div className="space-y-2">
        <label htmlFor="reminder-code" className="text-foreground block text-sm font-medium">
          {translate('admin.reminderTypes.form.code')}
        </label>

        <Input
          id="reminder-code"
          dir="ltr"
          placeholder="SUHOOR"
          readOnly={Boolean(reminderType)}
          maxLength={20}
          className="border-border-subtle bg-input focus-visible:border-primary-500 h-11 rounded-xl text-start uppercase"
          {...form.register('code')}
          aria-invalid={Boolean(codeError)}
        />

        {codeError && (
          <p className="text-destructive text-xs">{translate(String(codeError.message))}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="reminder-name-ar" className="text-foreground block text-sm font-medium">
          {translate('admin.reminderTypes.form.nameAr')}
        </label>

        <Input
          id="reminder-name-ar"
          dir="rtl"
          placeholder={translate('admin.reminderTypes.form.nameArPlaceholder')}
          className="border-border-subtle bg-input focus-visible:border-primary-500 h-11 rounded-xl"
          {...form.register('nameAr')}
          aria-invalid={Boolean(nameArError)}
        />

        {nameArError && (
          <p className="text-destructive text-xs">{translate(String(nameArError.message))}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="reminder-name-en" className="text-foreground block text-sm font-medium">
          {translate('admin.reminderTypes.form.nameEn')}
        </label>

        <Input
          id="reminder-name-en"
          dir="ltr"
          placeholder={translate('admin.reminderTypes.form.nameEnPlaceholder')}
          className="border-border-subtle bg-input focus-visible:border-primary-500 h-11 rounded-xl text-start"
          {...form.register('nameEn')}
          aria-invalid={Boolean(nameEnError)}
        />

        {nameEnError && (
          <p className="text-destructive text-xs">{translate(String(nameEnError.message))}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="reminder-minutes" className="text-foreground block text-sm font-medium">
          {translate('admin.reminderTypes.form.defaultMinutesBefore')}
        </label>

        <div className="relative">
          <Clock className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />

          <Input
            id="reminder-minutes"
            type="number"
            min={0}
            max={180}
            step={1}
            dir="ltr"
            className="border-border-subtle bg-input focus-visible:border-primary-500 h-11 rounded-xl ps-10 text-start"
            {...form.register('defaultMinutesBefore', {
              valueAsNumber: true,
            })}
            aria-invalid={Boolean(minutesError)}
          />
        </div>

        {minutesError && (
          <p className="text-destructive text-xs">{translate(String(minutesError.message))}</p>
        )}
      </div>

      <div className="border-gold-700/40 bg-gold-900/70 text-gold-300 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-6">
        <Info className="text-gold-400 mt-0.5 size-4 shrink-0" />
        <p>{translate('admin.reminderTypes.form.newUsersOnly')}</p>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <Button
          type="submit"
          disabled={isSaving || !isOnline}
          className="bg-primary-700 hover:bg-primary-600 h-10 rounded-xl px-6 font-semibold text-white"
        >
          {translate('admin.reminderTypes.form.save')}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={() => onOpenChange(false)}
          className="border-border-subtle bg-surface-raised/40 hover:bg-surface-hover h-10 rounded-xl px-6"
        >
          {translate('common.cancel')}
        </Button>
      </div>
    </form>
  );

  const isMobile = useIsMobile();

  return (
    <>
      {isMobile ? (
        <Drawer open onOpenChange={onOpenChange}>
          <DrawerContent className="border-border-subtle bg-card rounded-2xl sm:max-w-lg">
            <DrawerHeader className="text-start">
              <DrawerTitle>{headerTitle}</DrawerTitle>
              <DrawerDescription className="sr-only">{description}</DrawerDescription>
            </DrawerHeader>
            <div className="overflow-y-auto px-4 pb-6">{content}</div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog open onOpenChange={onOpenChange}>
          <DialogContent className="bg-surface-card border-border-subtle rounded-2xl sm:max-w-lg">
            <DialogHeader className="text-start">
              <DialogTitle>{headerTitle}</DialogTitle>
              <DialogDescription className="sr-only">{description}</DialogDescription>
            </DialogHeader>
            {content}
          </DialogContent>
        </Dialog>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={translate('admin.reminderTypes.confirm.title')}
        description={translate('admin.reminderTypes.confirm.description')}
        confirmLabel={translate('admin.reminderTypes.confirm.confirm')}
        cancelLabel={translate('common.cancel')}
        onConfirm={handleConfirm}
        isPending={isSaving}
        isConfirmDisabled={!isOnline}
      />
    </>
  );
}

export function ReminderTypeFormDialog({
  open,
  onOpenChange,
  reminderType = null,
  onSubmit,
}: ReminderTypeFormDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <ReminderTypeFormContent
      key={reminderType?.id ?? 'new-reminder-type'}
      reminderType={reminderType}
      onOpenChange={onOpenChange}
      onSubmit={onSubmit}
    />
  );
}
