import { useState } from 'react';
import { Archive, ArchiveRestore, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Progress } from '@/shared/ui/progress';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

import type { Goal } from '../types';

interface GoalCardProps {
  goal: Goal;
  ramadanDay: number | null;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
  onArchive: (goal: Goal) => void;
  onAddProgress: (goal: Goal, amount: number) => void;
  onDetails: (goal: Goal) => void;
}

export function GoalCard({
  goal,
  ramadanDay,
  onEdit,
  onDelete,
  onArchive,
  onAddProgress,
  onDetails,
}: GoalCardProps) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');

  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState('1');

  const isDaily = goal.type === 'DAILY';
  const currentValue = isDaily ? goal.todayValue : goal.totalValue;
  const progress = Math.min(100, Math.max(0, goal.progressPercent));

  const typeLabel = isDaily ? t('goals.dailyType') : t('goals.monthlyType');

  const canAddProgress =
    !goal.isArchived && ramadanDay !== null && ramadanDay >= 1 && ramadanDay <= 30;

  const parsedAmount = Number(customAmount);

  const isValidAmount =
    customAmount.trim() !== '' && Number.isFinite(parsedAmount) && parsedAmount > 0;

  const handleAddCustomProgress = () => {
    if (!isValidAmount) return;

    onAddProgress(goal, parsedAmount);
    setCustomDialogOpen(false);
    setCustomAmount('1');
  };

  const openCustomProgress = () => {
    setCustomAmount('1');
    setCustomDialogOpen(true);
  };

  return (
    <>
      <Card className="gap-4 rounded-2xl border border-[#21463c] bg-[#11302a] p-1 text-[#f4f0df] shadow-sm">
        <CardHeader className="flex-row items-start justify-between gap-3 px-4 pt-4 pb-0">
          <div className="min-w-0 flex-1 space-y-2 text-start">
            <CardTitle className="text-lg leading-7 font-semibold text-[#f4f0df]">
              {goal.title}
            </CardTitle>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                isDaily ? 'bg-[#d2a747]/15 text-[#e2be69]' : 'bg-[#247f9b]/15 text-[#65b9d1]'
              }`}
            >
              {typeLabel}
            </span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={isArabic ? 'إجراءات الهدف' : 'Goal actions'}
                className="size-9 shrink-0 rounded-lg text-[#8da99f] hover:bg-[#21463c] hover:text-[#e2be69]"
              >
                <MoreVertical className="size-5" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              sideOffset={6}
              className="min-w-52 rounded-xl border border-[#285044] bg-[#153b32] p-1.5 text-[#f4f0df] shadow-xl"
            >
              {!goal.isArchived && (
                <DropdownMenuItem
                  onSelect={openCustomProgress}
                  className="min-h-10 cursor-pointer gap-3 rounded-lg px-3 text-sm focus:bg-[#214d40] focus:text-[#e2be69]"
                >
                  <Plus className="size-4 text-[#e2be69]" />
                  {isArabic ? 'تسجيل تقدم' : 'Log progress'}
                </DropdownMenuItem>
              )}

              <DropdownMenuItem
                onSelect={() => onEdit(goal)}
                className="min-h-10 cursor-pointer gap-3 rounded-lg px-3 text-sm focus:bg-[#214d40] focus:text-[#e2be69]"
              >
                <Pencil className="size-4 text-[#8da99f]" />
                {t('goals.edit')}
              </DropdownMenuItem>

              {!goal.isArchived && (
                <DropdownMenuItem
                  onSelect={() => onArchive(goal)}
                  className="min-h-10 cursor-pointer gap-3 rounded-lg px-3 text-sm focus:bg-[#214d40] focus:text-[#e2be69]"
                >
                  <Archive className="size-4 text-[#8da99f]" />
                  {t('goals.archive')}
                </DropdownMenuItem>
              )}

              <DropdownMenuItem
                variant="destructive"
                onSelect={() => onDelete(goal)}
                className="min-h-10 cursor-pointer gap-3 rounded-lg px-3 text-sm"
              >
                <Trash2 className="size-4" />
                {t('goals.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>

        <CardContent className="space-y-4 px-4 pt-2 pb-4">
          {goal.description && (
            <p className="text-sm leading-6 text-[#8da99f]">{goal.description}</p>
          )}

          <button
            type="button"
            onClick={() => onDetails(goal)}
            aria-label={t('goals.details')}
            className="group flex w-full items-center justify-between gap-3 rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-[#d2a747]"
          >
            <span className="text-sm text-[#a6b8ae] transition-colors group-hover:text-[#f4f0df]">
              {currentValue} / {goal.targetValue} {goal.unit}
            </span>

            <span className="shrink-0 text-xs font-medium text-[#e2be69]">
              {Math.round(progress)}%
            </span>
          </button>

          <Progress
            value={progress}
            indicatorClassName="bg-[#d2a747]"
            className="h-2.5 bg-[#21463c]"
          />

          {canAddProgress && (
            <Button
              type="button"
              onClick={() => onAddProgress(goal, goal.todayValue + 1)}
              className="min-h-11 w-full rounded-xl bg-[#238b68] text-sm font-semibold text-white hover:bg-[#2b9c78]"
            >
              <Plus className="size-4" />
              {isArabic ? 'تسجيل تقدم' : 'Log progress'}
            </Button>
          )}

          {!goal.isArchived && ramadanDay === null && (
            <p className="text-xs text-[#8da99f]">{t('goals.progressUnavailable')}</p>
          )}
          {goal.isArchived && (
            <div className="flex justify-start" dir="ltr">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onArchive(goal)}
                className="min-h-10 gap-2 bg-transparent px-2 text-white hover:bg-transparent hover:text-[#e2be69]"
              >
                <ArchiveRestore className="size-4" />
                {isArabic ? 'استعادة' : 'Restore'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
        <DialogContent className="border-[#21463c] bg-[#11302a] text-[#f4efe1] sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{isArabic ? 'تسجيل تقدم' : 'Log progress'}</DialogTitle>

            <DialogDescription className="text-[#afc3ba]">{goal.title}</DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleAddCustomProgress();
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label
                htmlFor={`custom-amount-${goal.id}`}
                className="text-sm font-medium text-[#f4efe1]"
              >
                {t('goals.amount')} ({goal.unit})
              </label>

              <input
                id={`custom-amount-${goal.id}`}
                type="number"
                min="0"
                step="any"
                value={customAmount}
                onChange={(event) => setCustomAmount(event.target.value)}
                autoFocus
                className="h-11 w-full rounded-lg border border-[#21463c] bg-[#0a1c17] px-3 text-[#f4efe1] outline-none focus:border-[#d2a747]"
              />
            </div>

            <DialogFooter className="flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCustomDialogOpen(false)}
                className="flex-1 border-[#21463c] text-[#f4efe1]"
              >
                {t('goals.cancel')}
              </Button>

              <Button
                type="submit"
                disabled={!isValidAmount}
                className="flex-1 bg-[#d2a747] text-[#0a1c17] hover:bg-[#e2be69]"
              >
                {t('goals.confirm')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
