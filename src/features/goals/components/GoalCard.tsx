import { Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Progress } from '@/shared/ui/progress';

import type { Goal } from '../types';

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
}

export function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const { t } = useTranslation();

  const isDaily = goal.type === 'DAILY';
  const currentValue = isDaily ? goal.todayValue : goal.totalValue;
  const progress = Math.min(100, Math.max(0, goal.progressPercent));

  const typeLabel = isDaily ? t('goals.dailyType') : t('goals.monthlyType');

  return (
    <Card className="gap-4 border-[#21463c] bg-[#11302a] text-[#f4f0df]">
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <CardTitle className="text-base font-semibold">{goal.title}</CardTitle>

          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
              isDaily ? 'bg-[#d2a747]/15 text-[#d2a747]' : 'bg-[#247f9b]/15 text-[#65b9d1]'
            }`}
          >
            {typeLabel}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(goal)}
            aria-label={t('goals.edit')}
            className="rounded-lg p-2 text-[#8da99f] transition-colors hover:bg-[#21463c] hover:text-[#e2be69]"
          >
            <Pencil className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(goal)}
            aria-label={t('goals.delete')}
            className="rounded-lg p-2 text-[#8da99f] transition-colors hover:bg-[#21463c] hover:text-red-400"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {goal.description && <p className="text-sm leading-6 text-[#8da99f]">{goal.description}</p>}

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-[#a6b8ae]">
            {currentValue} / {goal.targetValue} {goal.unit}
          </span>

          <span className="shrink-0 text-xs font-medium text-[#d2a747]">
            {Math.round(progress)}%
          </span>
        </div>

        <Progress value={progress} indicatorClassName="bg-[#d2a747]" className="h-2 bg-[#21463c]" />
      </CardContent>
    </Card>
  );
}
