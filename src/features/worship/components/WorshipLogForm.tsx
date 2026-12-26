import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useBlocker } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, Gift, Moon, Sparkles, Sun, Users } from 'lucide-react';

import { Button } from '@/shared/ui/button';
import { Progress } from '@/shared/ui/progress';
import { Card } from '@/shared/ui/card';
import { Form, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Switch } from '@/shared/ui/switch';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { RamadanDayPicker } from './RamadanDayPicker';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/alert-dialog';

import type { FastMissReason } from '../api';
import { worshipSchema, type WorshipFormValues } from '../schemas';
import type { SaveWorshipDayPayload, WorshipLog, WorshipDaySummary } from '../types';

interface WorshipLogFormProps {
  worshipLog: WorshipLog;
  fastMissReasons: FastMissReason[];
  isArabic: boolean;
  isSaving: boolean;
  ramadanDay: number;
  selectedDay: number;
  days: WorshipDaySummary[];
  onSelectDay: (day: number) => void;
  onSubmit: (payload: SaveWorshipDayPayload) => Promise<boolean>;
}

const defaultValues: Omit<WorshipFormValues, 'fasted'> & {
  fasted: boolean;
} = {
  fasted: true,
  fastMissReasonId: null,
  congregationCount: 0,
  tarawihRakats: 0,
  qiyamRakats: 0,
  nawafilRakats: 0,
  morningAdhkar: false,
  eveningAdhkar: false,
  sadaqah: false,
};

export function WorshipLogForm({
  worshipLog,
  fastMissReasons,
  isArabic,
  isSaving,
  onSubmit,
  ramadanDay,
  selectedDay,
  days,
  onSelectDay,
}: WorshipLogFormProps) {
  const form = useForm<WorshipFormValues>({
    resolver: zodResolver(worshipSchema),
    defaultValues,
  });

  useEffect(() => {
    form.reset({
      fasted: worshipLog.fasted,
      fastMissReasonId: worshipLog.fastMissReasonId,
      congregationCount: worshipLog.congregationCount,
      tarawihRakats: worshipLog.tarawihRakats,
      qiyamRakats: worshipLog.qiyamRakats,
      nawafilRakats: worshipLog.nawafilRakats,
      morningAdhkar: worshipLog.morningAdhkar,
      eveningAdhkar: worshipLog.eveningAdhkar,
      sadaqah: worshipLog.sadaqah,
    });
  }, [worshipLog, form]);

  const values = useWatch({
    control: form.control,
  });

  const blocker = useBlocker(form.formState.isDirty);

  const completionItems = [
    values.fasted || values.fastMissReasonId !== null,
    (values.congregationCount ?? 0) > 0,
    (values.tarawihRakats ?? 0) > 0,
    (values.qiyamRakats ?? 0) > 0,
    (values.nawafilRakats ?? 0) > 0,
    Boolean(values.morningAdhkar && values.eveningAdhkar),
    Boolean(values.sadaqah),
  ];

  const completionCount = completionItems.filter(Boolean).length;
  const isOnline = useOnlineStatus();

  const handleSubmit = async (formValues: WorshipFormValues) => {
    return onSubmit({
      ramadanDay: worshipLog.ramadanDay,
      ...formValues,
    });
  };

  const numberFields = [
    {
      name: 'qiyamRakats' as const,
      label: isArabic ? 'قيام الليل' : 'Night prayer',
      icon: Moon,
    },
    {
      name: 'nawafilRakats' as const,
      label: isArabic ? 'النوافل والسنن الرواتب' : 'Nawafil and Sunnah',
      icon: Sun,
    },
    {
      name: 'tarawihRakats' as const,
      label: isArabic ? 'التراويح' : 'Tarawih',
      icon: Sparkles,
    },
  ];

  const toggleFields = [
    {
      name: 'morningAdhkar' as const,
      label: isArabic ? 'أذكار الصباح' : 'Morning adhkar',
    },
    {
      name: 'eveningAdhkar' as const,
      label: isArabic ? 'أذكار المساء' : 'Evening adhkar',
    },
    {
      name: 'sadaqah' as const,
      label: isArabic ? 'الصدقة' : 'Sadaqah',
    },
  ];

  const renderNumberField = (name: (typeof numberFields)[number]['name']) => {
    const item = numberFields.find((field) => field.name === name);

    if (!item) return null;

    const Icon = item.icon;

    return (
      <Card key={item.name} className="border-[#234b40] bg-[#11332b] p-4 text-[#f3efdf]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-[#19483b] text-[#55c49a]">
              <Icon size={20} />
            </div>

            <div>
              <p className="font-semibold">{item.label}</p>
              <p className="text-xs text-[#78988b]">
                {isArabic ? 'عدد الركعات' : 'Number of rakats'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#285044] bg-[#0b241e] p-2">
            <FormField
              control={form.control}
              name={item.name}
              render={({ field }) => (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-7 text-[#a9c5b9] hover:bg-[#19483b] hover:text-white"
                    disabled={field.value <= 0}
                    aria-label={isArabic ? 'تقليل' : 'Decrease'}
                    onClick={() => field.onChange(field.value - 1)}
                  >
                    −
                  </Button>

                  <span className="min-w-7 text-center font-semibold" dir="ltr">
                    {field.value}
                  </span>

                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-7 text-[#55c49a] hover:bg-[#19483b] hover:text-white"
                    disabled={field.value >= 20}
                    aria-label={isArabic ? 'زيادة' : 'Increase'}
                    onClick={() => field.onChange(field.value + 1)}
                  >
                    +
                  </Button>
                </>
              )}
            />
          </div>
        </div>

        <FormField control={form.control} name={item.name} render={() => <FormMessage />} />
      </Card>
    );
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
        {/* Page heading */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#f3efdf]">
            {isArabic ? 'العبادات اليومية' : 'Daily Worship'}
          </h1>
          <p className="text-sm text-[#78988b]">
            {isArabic
              ? 'سجّل ما أنجزته اليوم، تقبّل الله منك.'
              : 'Record your worship achievements today.'}
          </p>
        </div>

        {/* Day picker and daily completion */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Card className="flex min-w-0 items-center border-[#234b40] bg-[#12372e] p-3 text-[#f3efdf]">
            <div className="w-full">
              <p className="mb-2 text-xs text-[#78988b]">
                {isArabic ? 'اختر يوم رمضان' : 'Select Ramadan day'}
              </p>

              <RamadanDayPicker
                ramadanDay={ramadanDay}
                selectedDay={selectedDay}
                days={days}
                onSelectDay={onSelectDay}
                isArabic={isArabic}
              />
            </div>
          </Card>

          <Card className="flex min-w-0 flex-col justify-center border-[#234b40] bg-[#12372e] p-3 text-[#f3efdf]">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-[#78988b]">
                {isArabic ? 'إنجاز اليوم' : "Today's progress"}
              </p>

              <span className="text-lg font-semibold text-[#e2bd62]" dir="ltr">
                {completionCount} / 7
              </span>
            </div>

            <Progress
              value={(completionCount / 7) * 100}
              className="mt-3 h-2 bg-[#285044]"
              indicatorClassName="bg-[#e2bd62]"
            />
          </Card>
        </div>

        {/* Worship sections */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          {/* Right column in RTL */}
          <div className="flex flex-col gap-4">
            {/* Fasting */}
            <Card className="space-y-4 border-[#234b40] bg-[#12372e] p-5 text-[#f3efdf]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#493b1c] text-[#e2bd62]">
                    <Moon size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold">{isArabic ? 'الصيام' : 'Fasting'}</h3>
                    <p className="text-xs text-[#78988b]">
                      {isArabic ? 'تم صيام اليوم' : 'Fasted today'}
                    </p>
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="fasted"
                  render={({ field }) => (
                    <FormItem>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="data-[state=checked]:bg-[#258c6a] data-[state=unchecked]:bg-[#285044]"
                      />
                    </FormItem>
                  )}
                />
              </div>

              {!values.fasted && (
                <FormField
                  control={form.control}
                  name="fastMissReasonId"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm text-[#b8cfc4]">
                        {isArabic ? 'سبب عدم الصيام' : 'Reason for missing the fast'}
                      </FormLabel>

                      <Select
                        value={field.value?.toString() ?? ''}
                        onValueChange={(value) => field.onChange(Number(value))}
                      >
                        <SelectTrigger className="h-12 w-full border-[#285044] bg-[#0b241e] text-[#f3efdf]">
                          <SelectValue placeholder={isArabic ? 'اختر السبب' : 'Select a reason'} />
                        </SelectTrigger>

                        <SelectContent>
                          {fastMissReasons.map((reason) => (
                            <SelectItem key={reason.id} value={reason.id.toString()}>
                              {reason.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </Card>

            {/* Congregational prayers */}
            <Card className="space-y-4 border-[#234b40] bg-[#12372e] p-5 text-[#f3efdf]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#493b1c] text-[#e2bd62]">
                    <Users size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {isArabic ? 'صلاة الجماعة' : 'Congregational prayers'}
                    </h3>
                    <p className="text-xs text-[#78988b]">
                      {isArabic ? 'من 5 صلوات' : 'Out of 5 prayers'}
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-[#493b1c] px-3 py-1 text-xs font-semibold text-[#e2bd62]">
                  {values.congregationCount ?? 0}/5
                </span>
              </div>

              <FormField
                control={form.control}
                name="congregationCount"
                render={({ field }) => (
                  <FormItem>
                    <div className="grid grid-cols-6 gap-2">
                      {[0, 1, 2, 3, 4, 5].map((count) => (
                        <Button
                          key={count}
                          type="button"
                          size="icon"
                          variant="outline"
                          className={
                            field.value === count
                              ? 'h-10 w-full border-[#43b98d] bg-[#19483b] text-[#55c49a]'
                              : 'h-10 w-full border-[#285044] bg-[#0b241e] text-[#78988b] hover:bg-[#19483b]'
                          }
                          aria-label={`${count}`}
                          aria-pressed={field.value === count}
                          onClick={() => field.onChange(count)}
                        >
                          {count}
                        </Button>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </Card>

            {/* Tarawih */}
            {renderNumberField('tarawihRakats')}
          </div>

          {/* Left column in RTL */}
          <div className="flex flex-col gap-4">
            {/* Qiyam */}
            {renderNumberField('qiyamRakats')}

            {/* Nawafil */}
            {renderNumberField('nawafilRakats')}

            {/* Adhkar */}
            <Card className="space-y-4 border-[#234b40] bg-[#12372e] p-5 text-[#f3efdf]">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-[#493b1c] text-[#e2bd62]">
                  <BookOpen size={21} />
                </div>

                <div>
                  <h3 className="font-semibold">{isArabic ? 'الأذكار' : 'Adhkar'}</h3>
                  <p className="text-xs text-[#78988b]">
                    {isArabic ? 'الصباح والمساء' : 'Morning and evening'}
                  </p>
                </div>
              </div>

              {toggleFields
                .filter((item) => item.name !== 'sadaqah')
                .map((item) => (
                  <FormField
                    key={item.name}
                    control={form.control}
                    name={item.name}
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-xl bg-[#0b2922] p-3">
                        <FormLabel className="cursor-pointer">{item.label}</FormLabel>

                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={(event) => field.onChange(event.target.checked)}
                          className="size-5 cursor-pointer accent-[#258c6a]"
                          aria-label={item.label}
                        />
                      </FormItem>
                    )}
                  />
                ))}
            </Card>

            {/* Sadaqah */}
            <Card className="border-[#234b40] bg-[#12372e] p-5 text-[#f3efdf]">
              <FormField
                control={form.control}
                name="sadaqah"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-[#493b1c] text-[#e2bd62]">
                        <Gift size={21} />
                      </div>

                      <div>
                        <FormLabel className="font-semibold">
                          {isArabic ? 'الصدقة' : 'Sadaqah'}
                        </FormLabel>
                        <p className="text-xs text-[#78988b]">
                          {isArabic ? 'هل تصدقت اليوم؟' : 'Did you give charity today?'}
                        </p>
                      </div>
                    </div>

                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="data-[state=checked]:bg-[#258c6a] data-[state=unchecked]:bg-[#285044]"
                    />
                  </FormItem>
                )}
              />
            </Card>
          </div>
        </div>

        {/* Save and undo changes */}
        <div className="rounded-2xl border border-[#234b40] bg-[#12372e] p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Last saved */}
            <div className="text-sm text-[#78988b]">
              {worshipLog.updatedAt ? (
                <>
                  <p className="text-[#55c49a]">{isArabic ? 'تم الحفظ ✓' : 'Saved ✓'}</p>
                  <p className="text-xs">
                    {isArabic ? 'آخر حفظ: ' : 'Last saved: '}
                    {new Date(worshipLog.updatedAt).toLocaleString(isArabic ? 'ar' : 'en', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </>
              ) : (
                <p>{isArabic ? 'لم يتم الحفظ بعد' : 'Not saved yet'}</p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={!form.formState.isDirty || isSaving}
                onClick={() =>
                  form.reset({
                    fasted: worshipLog.fasted,
                    fastMissReasonId: worshipLog.fastMissReasonId,
                    congregationCount: worshipLog.congregationCount,
                    tarawihRakats: worshipLog.tarawihRakats,
                    qiyamRakats: worshipLog.qiyamRakats,
                    nawafilRakats: worshipLog.nawafilRakats,
                    morningAdhkar: worshipLog.morningAdhkar,
                    eveningAdhkar: worshipLog.eveningAdhkar,
                    sadaqah: worshipLog.sadaqah,
                  })
                }
                className="border-[#285044] text-[#a9c5b9] hover:bg-[#19483b]"
              >
                {isArabic ? 'تراجع عن التغييرات' : 'Undo changes'}
              </Button>

              <Button
                type="submit"
                className="min-w-40 bg-[#258c6a] text-white hover:bg-[#1d7659]"
                disabled={isSaving || !form.formState.isDirty || !isOnline}
              >
                {isSaving
                  ? isArabic
                    ? 'جارٍ الحفظ...'
                    : 'Saving...'
                  : isArabic
                    ? 'حفظ سجل اليوم ✓'
                    : 'Save today ✓'}
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Unsaved changes dialog */}
      <AlertDialog open={blocker.state === 'blocked'}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isArabic ? 'تغييرات غير محفوظة' : 'Unsaved changes'}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {isArabic
                ? 'لديك تغييرات لم تحفظها. هل تريد مغادرة الصفحة وفقدان هذه التغييرات؟'
                : 'You have unsaved changes. Are you sure you want to leave and discard them?'}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => blocker.reset?.()}>
              {isArabic ? 'البقاء في الصفحة' : 'Stay on page'}
            </AlertDialogCancel>

            <AlertDialogAction onClick={() => blocker.proceed?.()}>
              {isArabic ? 'مغادرة الصفحة' : 'Leave page'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Form>
  );
}
