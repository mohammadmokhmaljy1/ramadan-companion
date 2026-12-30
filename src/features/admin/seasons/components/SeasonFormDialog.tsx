import { addDays, format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { CalendarDays, Info, Moon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { ApiError } from '@/shared/api/api-error';
import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

import type { Season, SeasonPayload } from '../types';

interface SeasonFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  season?: Season | null;
  onSubmit: (payload: SeasonPayload) => Promise<unknown>;
}

const seasonSchema = z.object({
  hijriYear: z
    .number({ error: 'admin.seasons.errors.hijriYearInvalid' })
    .int({ error: 'admin.seasons.errors.hijriYearInvalid' })
    .min(1, { error: 'admin.seasons.errors.hijriYearInvalid' }),
  startDate: z.string().min(1, { error: 'admin.seasons.errors.startDateRequired' }),
  daysCount: z.union([z.literal(29), z.literal(30)]),
});
type SeasonFormValues = z.infer<typeof seasonSchema>;

function toLocalDate(value: string): Date {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number);

  return new Date(year, month - 1, day);
}

function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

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

function SeasonFormContent({
  season,
  onOpenChange,
  onSubmit,
}: Omit<SeasonFormDialogProps, 'open'>) {
  const { t, i18n } = useTranslation();
  const translate = (key: string): string => t(key as never) as string;
  const isArabic = i18n.language.startsWith('ar');
  const isOnline = useOnlineStatus();

  const form = useForm<SeasonFormValues>({
    resolver: zodResolver(seasonSchema),
    defaultValues: {
      hijriYear: season?.hijriYear ?? 1448,
      startDate: season?.startDate ?? '',
      daysCount: season?.daysCount ?? 30,
    },
  });

  const startDate = useWatch({
    control: form.control,
    name: 'startDate',
  });

  const daysCount = useWatch({
    control: form.control,
    name: 'daysCount',
  });

  const endDate =
    startDate && daysCount ? toDateString(addDays(toLocalDate(startDate), daysCount - 1)) : null;

  async function handleSubmit(values: SeasonFormValues) {
    if (!isOnline) {
      return;
    }
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'SEASON_OVERLAP') {
        const details = Array.isArray(error.details) ? error.details : [];

        let hasHijriYearError = false;
        let hasStartDateError = false;

        for (const detail of details) {
          if (typeof detail === 'object' && detail !== null && 'field' in detail) {
            if (detail.field === 'hijriYear') {
              form.setError('hijriYear', {
                type: 'server',
                message: 'admin.seasons.errors.hijriYearOverlap',
              });
              hasHijriYearError = true;
            }

            if (detail.field === 'startDate') {
              form.setError('startDate', {
                type: 'server',
                message: 'admin.seasons.errors.startDateOverlap',
              });
              hasStartDateError = true;
            }
          }
        }

        if (!hasHijriYearError && !hasStartDateError) {
          form.setError('hijriYear', {
            type: 'server',
            message: 'admin.seasons.errors.overlap',
          });
          form.setError('startDate', {
            type: 'server',
            message: 'admin.seasons.errors.overlap',
          });
        }

        return;
      }

      toast.error(
        error instanceof Error ? error.message : translate('admin.seasons.errors.saveFailed'),
      );
    }
  }

  const hijriYearError = form.formState.errors.hijriYear;
  const startDateError = form.formState.errors.startDate;
  const isPending = form.formState.isSubmitting;

  const title = season
    ? translate('admin.seasons.form.editTitle')
    : translate('admin.seasons.form.createTitle');

  const description = translate('admin.seasons.form.description');

  const headerTitle = (
    <div className="flex items-center gap-3">
      <div className="bg-gold-900 text-gold-400 border-gold-700/30 flex size-10 shrink-0 items-center justify-center rounded-xl border">
        <CalendarDays className="size-5" />
      </div>
      <div className="min-w-0 text-start">
        <span className="block">{title}</span>
      </div>
    </div>
  );

  const content = (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5 pt-2">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="hijriYear" className="text-foreground block text-sm font-medium">
            {translate('admin.seasons.form.hijriYear')}
          </label>

          <div className="relative">
            <Moon className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
            <Input
              id="hijriYear"
              type="number"
              min={1}
              dir="ltr"
              className="border-border-subtle bg-input focus-visible:border-primary-500 h-11 rounded-xl ps-10 text-start"
              {...form.register('hijriYear', { valueAsNumber: true })}
              aria-invalid={Boolean(hijriYearError)}
            />
          </div>

          {hijriYearError && (
            <p className="text-destructive text-xs">{translate(String(hijriYearError.message))}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-foreground block text-sm font-medium">
            {translate('admin.seasons.form.startDate')}
          </label>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="border-border-subtle bg-input hover:bg-surface-hover h-11 w-full justify-between rounded-xl px-3 font-normal"
              >
                <span className="truncate">
                  {startDate
                    ? format(toLocalDate(startDate), 'd MMMM yyyy', {
                        locale: isArabic ? ar : enUS,
                      })
                    : translate('admin.seasons.form.selectDate')}
                </span>
                <CalendarDays className="text-muted-foreground size-4 shrink-0" />
              </Button>
            </PopoverTrigger>

            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={startDate ? toLocalDate(startDate) : undefined}
                onSelect={(date) => {
                  if (date) {
                    form.setValue('startDate', toDateString(date), {
                      shouldValidate: true,
                    });
                    form.clearErrors('startDate');
                  }
                }}
                locale={isArabic ? ar : enUS}
              />
            </PopoverContent>
          </Popover>

          {startDateError && (
            <p className="text-destructive text-xs">{translate(String(startDateError.message))}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-foreground block text-sm font-medium">
          {translate('admin.seasons.form.daysCount')}
        </label>

        <div className="bg-input border-border-subtle grid grid-cols-2 rounded-xl border p-1">
          {([30, 29] as const).map((option) => {
            const isSelected = daysCount === option;

            return (
              <button
                key={option}
                type="button"
                onClick={() =>
                  form.setValue('daysCount', option, {
                    shouldValidate: true,
                  })
                }
                className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                  isSelected
                    ? 'border-primary-600/60 bg-surface-raised text-primary-500 border'
                    : 'text-muted-foreground hover:text-foreground border border-transparent'
                }`}
              >
                {isArabic ? `${option} يوماً` : `${option} days`}
              </button>
            );
          })}
        </div>
      </div>

      {endDate && (
        <div className="border-border-subtle bg-surface-raised/60 flex items-center justify-between gap-3 rounded-xl border px-4 py-3">
          <p className="text-muted-foreground text-sm">
            {translate('admin.seasons.form.computedEndDate')}
          </p>
          <p className="text-gold-400 text-sm font-semibold">
            {format(toLocalDate(endDate), 'd MMMM yyyy', {
              locale: isArabic ? ar : enUS,
            })}
          </p>
        </div>
      )}

      <div className="border-gold-700/40 bg-gold-900/70 text-gold-300 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-6 sm:items-center">
        <Info className="text-gold-400 mt-0.5 size-4 shrink-0 sm:mt-0" />
        <p>{translate('admin.seasons.form.dateHint')}</p>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <Button
          type="submit"
          disabled={isPending || !isOnline}
          className="bg-primary-700 hover:bg-primary-600 h-10 rounded-xl px-6 font-semibold text-white"
        >
          {isPending ? translate('common.saving') : translate('admin.seasons.form.save')}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onOpenChange(false)}
          className="border-border-subtle bg-surface-raised/40 hover:bg-surface-hover h-10 rounded-xl px-6"
        >
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  );

  return useIsMobile() ? (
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
  );
}

export function SeasonFormDialog({
  open,
  onOpenChange,
  season = null,
  onSubmit,
}: SeasonFormDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <SeasonFormContent
      key={season?.id ?? 'new-season'}
      season={season}
      onOpenChange={onOpenChange}
      onSubmit={onSubmit}
    />
  );
}
