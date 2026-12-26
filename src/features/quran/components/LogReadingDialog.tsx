import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApiError } from '@/shared/api/api-error';
import type { ApiErrorDetail } from '@/shared/types/api';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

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
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import type { CreateReadingLogPayload } from '../types';

interface LogReadingDialogProps {
  lastPage: number;
  wirdToday: number;
  isArabic: boolean;
  onSubmit: (values: CreateReadingLogPayload) => Promise<void>;
}

interface LogReadingFormValues {
  fromPage: number;
  toPage: number;
}

export function LogReadingDialog({
  lastPage,
  wirdToday,
  isArabic,
  onSubmit,
}: LogReadingDialogProps) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const isOnline = useOnlineStatus();

  const firstPage = lastPage + 1;

  const schema = z
    .object({
      fromPage: z
        .number()
        .int()
        .min(1, isArabic ? 'يجب أن تكون الصفحة 1 على الأقل.' : 'Page must be at least 1.')
        .max(604, isArabic ? 'الحد الأقصى هو الصفحة 604.' : 'Maximum page is 604.'),

      toPage: z
        .number()
        .int()
        .min(1, isArabic ? 'يجب أن تكون الصفحة 1 على الأقل.' : 'Page must be at least 1.')
        .max(604, isArabic ? 'الحد الأقصى هو الصفحة 604.' : 'Maximum page is 604.'),
    })
    .refine((values) => values.toPage >= values.fromPage, {
      path: ['toPage'],
      message: isArabic
        ? 'يجب أن تكون صفحة النهاية أكبر من أو تساوي صفحة البداية.'
        : 'To page must be greater than or equal to from page.',
    });

  const form = useForm<LogReadingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fromPage: firstPage,
      toPage: firstPage,
    },
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 639px)');

    const updateScreenSize = () => {
      setIsMobile(mediaQuery.matches);
    };

    updateScreenSize();
    mediaQuery.addEventListener('change', updateScreenSize);

    return () => {
      mediaQuery.removeEventListener('change', updateScreenSize);
    };
  }, []);

  useEffect(() => {
    form.reset({
      fromPage: firstPage,
      toPage: firstPage,
    });
  }, [firstPage, form]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (nextOpen) {
      form.reset({
        fromPage: firstPage,
        toPage: firstPage,
      });
    }
  };

  const setQuickRange = (pages: number) => {
    const fromPage = form.getValues('fromPage');

    if (!Number.isInteger(fromPage) || fromPage < 1 || fromPage > 604) {
      return;
    }

    const toPage = Math.min(fromPage + pages - 1, 604);

    form.setValue('toPage', toPage, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleSubmit = async (values: CreateReadingLogPayload) => {
    try {
      await onSubmit(values);
      handleOpenChange(false);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 400 &&
        error.code === 'INVALID_PAGE_RANGE'
      ) {
        const details = error.details as ApiErrorDetail[] | undefined;

        if (details?.length) {
          details.forEach((detail) => {
            if (detail.field === 'fromPage' || detail.field === 'toPage') {
              form.setError(detail.field, {
                type: 'server',
                message: detail.errors[0],
              });
            }
          });
        } else {
          form.setError('toPage', {
            type: 'server',
            message: isArabic ? 'نطاق الصفحات غير صحيح.' : 'The selected page range is invalid.',
          });
        }

        return;
      }

      throw error;
    }
  };

  const formContent = (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="fromPage">{isArabic ? 'من صفحة' : 'From page'}</Label>

          <Input
            id="fromPage"
            type="number"
            inputMode="numeric"
            min={1}
            max={604}
            {...form.register('fromPage', { valueAsNumber: true })}
            aria-invalid={!!form.formState.errors.fromPage}
          />

          {form.formState.errors.fromPage && (
            <p role="alert" className="text-xs text-red-400">
              {form.formState.errors.fromPage.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="toPage">{isArabic ? 'إلى صفحة' : 'To page'}</Label>

          <Input
            id="toPage"
            type="number"
            inputMode="numeric"
            min={1}
            max={604}
            {...form.register('toPage', { valueAsNumber: true })}
            aria-invalid={!!form.formState.errors.toPage}
          />

          {form.formState.errors.toPage && (
            <p role="alert" className="text-xs text-red-400">
              {form.formState.errors.toPage.message}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => setQuickRange(1)} className="flex-1">
          {isArabic ? '+1 صفحة' : '+1 page'}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => setQuickRange(20)}
          className="flex-1"
        >
          {isArabic ? '+1 جزء (20 صفحة)' : '+1 juz (20 pages)'}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={wirdToday <= 0}
          onClick={() => setQuickRange(wirdToday)}
          className="flex-1"
        >
          {isArabic ? 'إكمال الورد' : 'Finish wird'}
        </Button>
      </div>

      <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !isOnline}>
        {isArabic ? 'حفظ القراءة' : 'Save reading'}
      </Button>
    </form>
  );

  return (
    <>
      <Button type="button" onClick={() => handleOpenChange(true)}>
        {isArabic ? 'تسجيل قراءة' : 'Log reading'}
      </Button>

      {isMobile ? (
        <Drawer open={open} onOpenChange={handleOpenChange}>
          <DrawerContent className="border-[#21463c] bg-[#11302a] text-[#f4efe1]">
            <DrawerHeader>
              <DrawerTitle>{isArabic ? 'تسجيل قراءة' : 'Log reading'}</DrawerTitle>
              <DrawerDescription className="text-[#afc3ba]">
                {isArabic
                  ? 'حدد نطاق الصفحات التي قرأتها.'
                  : 'Enter the range of pages you have read.'}
              </DrawerDescription>
            </DrawerHeader>

            <div className="px-4 pb-6">{formContent}</div>
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent className="border-[#21463c] bg-[#11302a] text-[#f4efe1]">
            <DialogHeader>
              <DialogTitle>{isArabic ? 'تسجيل قراءة' : 'Log reading'}</DialogTitle>
              <DialogDescription className="text-[#afc3ba]">
                {isArabic
                  ? 'حدد نطاق الصفحات التي قرأتها.'
                  : 'Enter the range of pages you have read.'}
              </DialogDescription>
            </DialogHeader>

            {formContent}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
