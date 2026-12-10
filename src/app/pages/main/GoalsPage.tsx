import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Target } from 'lucide-react';

import { GoalCard } from '@/features/goals/components/GoalCard';
import { GoalFormDialog } from '@/features/goals/components/GoalFormDialog';
import { useGoals } from '@/features/goals/hooks/useGoals';
import { useCreateGoal } from '@/features/goals/hooks/useCreateGoal';
import { useUpdateGoal } from '@/features/goals/hooks/useUpdateGoal';
import { useDeleteGoal } from '@/features/goals/hooks/useDeleteGoal';

import type { Goal, CreateGoalPayload } from '@/features/goals/types';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { LoadingSkeleton } from '@/shared/components/LoadingSkeleton';

import { Button } from '@/shared/ui/button';

export default function GoalsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');

  const goalsQuery = useGoals();
  const createMutation = useCreateGoal();
  const updateMutation = useUpdateGoal();
  const deleteMutation = useDeleteGoal();

  const [formOpen, setFormOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | undefined>();
  const [goalToDelete, setGoalToDelete] = useState<Goal | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openCreateForm = () => {
    setSelectedGoal(undefined);
    setActionError(null);
    setFormOpen(true);
  };

  const openEditForm = (goal: Goal) => {
    setSelectedGoal(goal);
    setActionError(null);
    setFormOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);

    if (!open) {
      setSelectedGoal(undefined);
    }
  };

  const handleSave = async (payload: CreateGoalPayload) => {
    setActionError(null);

    try {
      if (selectedGoal) {
        await updateMutation.mutateAsync({
          id: selectedGoal.id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('goals.unableToSave'));

      throw error;
    }
  };

  const handleDelete = async () => {
    if (!goalToDelete) return;

    setActionError(null);

    try {
      await deleteMutation.mutateAsync(goalToDelete.id);
      setGoalToDelete(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('goals.unableToDelete'));
    }
  };

  if (goalsQuery.isPending) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 p-5 sm:p-8">
        <LoadingSkeleton count={3} />
      </main>
    );
  }

  if (goalsQuery.isError) {
    return (
      <main className="mx-auto w-full max-w-5xl p-5 sm:p-8">
        <ErrorState
          title={t('goals.unableToLoad')}
          description={goalsQuery.error.message}
          onRetry={() => {
            void goalsQuery.refetch();
          }}
        />
      </main>
    );
  }

  const goals = goalsQuery.data ?? [];
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <main
      dir={isArabic ? 'rtl' : 'ltr'}
      className="mx-auto min-h-full w-full max-w-5xl space-y-6 p-5 pb-28 sm:p-8"
    >
      <header className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[#f4f0df]">{t('goals.title')}</h1>

          <p className="text-sm text-[#a6b8ae]">{t('goals.subtitle')}</p>
        </div>

        {goals.length > 0 && (
          <Button type="button" onClick={openCreateForm} className="hidden shrink-0 sm:inline-flex">
            <Plus className="size-4" />
            {t('goals.newGoal')}
          </Button>
        )}
      </header>

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
        >
          {actionError}
        </p>
      )}

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title={t('goals.emptyTitle')}
          description={t('goals.emptyDescription')}
          action={{
            label: t('goals.addFirstGoal'),
            onClick: openCreateForm,
          }}
        />
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onEdit={openEditForm} onDelete={setGoalToDelete} />
          ))}
        </section>
      )}

      <Button
        type="button"
        onClick={openCreateForm}
        aria-label={t('goals.addGoal')}
        className="fixed end-4 bottom-6 z-30 size-14 rounded-full bg-[#d2a747] p-0 text-[#0a1c17] shadow-lg hover:bg-[#e2be69] sm:hidden"
      >
        <Plus className="size-6" />
      </Button>

      <GoalFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        isArabic={isArabic}
        initialValues={selectedGoal}
        onSubmit={handleSave}
        isPending={isSaving}
      />

      <ConfirmDialog
        open={goalToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setGoalToDelete(null);
        }}
        title={t('goals.deleteGoal')}
        description={t('goals.deleteConfirmation', {
          title: goalToDelete?.title ?? '',
        })}
        confirmLabel={t('goals.delete')}
        cancelLabel={t('goals.cancel')}
        onConfirm={() => {
          void handleDelete();
        }}
        isPending={deleteMutation.isPending}
      />
    </main>
  );
}
