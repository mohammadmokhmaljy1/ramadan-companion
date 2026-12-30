import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { MessageSquareQuote } from 'lucide-react';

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

import type { Dua, DuaPayload } from '../types';

interface DuaFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dua: Dua;
  onSubmit: (payload: DuaPayload) => Promise<unknown>;
}

const duaSchema = z.object({
  textAr: z
    .string()
    .trim()
    .min(1, { error: 'admin.duas.errors.textArRequired' })
    .max(500, { error: 'admin.duas.errors.textArMaxLength' }),
  textEn: z.string(),
  source: z.string(),
});

type DuaFormValues = z.infer<typeof duaSchema>;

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

function DuaFormContent({ dua, onOpenChange, onSubmit }: Omit<DuaFormDialogProps, 'open'>) {
  const { t } = useTranslation();
  const translate = (key: string): string => t(key as never) as string;
  const isOnline = useOnlineStatus();

  const form = useForm<DuaFormValues>({
    resolver: zodResolver(duaSchema),
    defaultValues: {
      textAr: dua.textAr,
      textEn: dua.textEn,
      source: dua.source,
    },
  });

  const textAr = useWatch({
    control: form.control,
    name: 'textAr',
  });

  async function handleSubmit(values: DuaFormValues) {
    if (!isOnline) {
      return;
    }

    await onSubmit(values);
    onOpenChange(false);
  }

  const isPending = form.formState.isSubmitting;
  const textArError = form.formState.errors.textAr;
  const previewText = textAr?.trim() ? textAr : dua.textAr;

  const header = (
    <div className="flex w-full items-center justify-between gap-3 pe-6 text-start">
      <span className="text-lg font-bold tracking-tight text-[#e9f2ee]">
        {translate('admin.duas.form.title')} {dua.ramadanDay}
      </span>

      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#8e6622]/60 bg-[#362811] text-[#e0a84b]">
        <MessageSquareQuote className="h-4 w-4" />
      </span>
    </div>
  );

  const content = (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 pt-1">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="dua-text-ar" className="block text-sm font-medium text-[#b8cdc4]">
            {translate('admin.duas.form.textAr')}
          </label>

          <span className="text-[11px] text-[#749388] tabular-nums" dir="ltr">
            {textAr?.length ?? 0}/500
          </span>
        </div>

        <textarea
          id="dua-text-ar"
          dir="rtl"
          rows={4}
          maxLength={500}
          className="w-full resize-y rounded-xl border border-[#2f9e73] bg-[#0b241c] px-4 py-3.5 text-start text-lg leading-8 text-[#eef6f2] shadow-[0_0_0_1px_rgba(47,158,115,0.2)] transition-colors outline-none placeholder:text-[#5e7d72] focus-visible:border-[#34d399] focus-visible:ring-2 focus-visible:ring-[#10b981]/25"
          {...form.register('textAr')}
          aria-invalid={Boolean(textArError)}
        />

        {textArError ? (
          <p className="text-xs text-rose-400">{translate(String(textArError.message))}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label htmlFor="dua-text-en" className="block text-sm font-medium text-[#b8cdc4]">
          {translate('admin.duas.form.textEn')}
        </label>

        <textarea
          id="dua-text-en"
          dir="ltr"
          rows={3}
          className="w-full resize-y rounded-xl border border-[#1e3c33] bg-[#0c231c] px-4 py-3 text-start text-sm leading-6 text-[#d6e4de] transition-colors outline-none placeholder:text-[#5e7d72] focus-visible:border-[#2f9e73] focus-visible:ring-2 focus-visible:ring-[#10b981]/20"
          {...form.register('textEn')}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="dua-source" className="block text-sm font-medium text-[#b8cdc4]">
          {translate('admin.duas.form.source')}
        </label>

        <Input
          id="dua-source"
          dir="auto"
          className="h-11 rounded-xl border-[#1e3c33] bg-[#0c231c] px-4 text-sm text-[#e9f2ee] placeholder:text-[#5e7d72] focus-visible:border-[#2f9e73] focus-visible:ring-[#10b981]/20"
          {...form.register('source')}
        />
      </div>

      <div
        dir="rtl"
        className="rounded-xl border border-[#7c5a1e]/75 bg-gradient-to-b from-[#2f230e] to-[#241b0b] px-5 py-4 text-center shadow-inner"
      >
        <p className="mb-1.5 text-xs font-medium text-[#d49b38]">
          {translate('admin.duas.form.preview')} · {dua.ramadanDay}
        </p>
        <p className="text-xl leading-9 text-[#f3dfb0]">{previewText}</p>
      </div>

      <div className="flex items-center justify-start gap-2.5 pt-2">
        <Button
          type="submit"
          disabled={isPending || !isOnline}
          className="h-10 rounded-lg border border-[#34b482]/40 bg-[#278f66] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2fa376]"
        >
          {isPending ? translate('common.saving') : translate('admin.duas.form.save')}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => onOpenChange(false)}
          className="h-10 rounded-lg border-[#224238] bg-[#0e261f] px-5 text-sm font-medium text-[#c5d7d0] transition-colors hover:bg-[#16362d] hover:text-white"
        >
          {translate('common.cancel')}
        </Button>
      </div>
    </form>
  );

  return useIsMobile() ? (
    <Drawer open onOpenChange={onOpenChange}>
      <DrawerContent className="rounded-t-2xl border-[#1f3e34] bg-[#0e2720] text-[#e9f2ee]">
        <DrawerHeader className="text-start">
          <DrawerTitle>{header}</DrawerTitle>
          <DrawerDescription className="sr-only">
            {translate('admin.duas.form.description')}
          </DrawerDescription>
        </DrawerHeader>
        <div className="overflow-y-auto px-4 pb-6">{content}</div>
      </DrawerContent>
    </Drawer>
  ) : (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border-[#1f3e34] bg-[#0e2720] p-6 text-[#e9f2ee] shadow-[0_28px_70px_rgba(0,0,0,0.72)] sm:max-w-[560px]">
        <DialogHeader className="space-y-0 text-start">
          <DialogTitle>{header}</DialogTitle>
          <DialogDescription className="sr-only">
            {translate('admin.duas.form.description')}
          </DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
}

export function DuaFormDialog(props: DuaFormDialogProps) {
  if (!props.open) {
    return null;
  }

  return <DuaFormContent key={props.dua.ramadanDay} {...props} />;
}
