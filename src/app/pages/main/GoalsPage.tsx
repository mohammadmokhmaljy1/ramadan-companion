import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Archive, Plus, Target } from 'lucide-react';

import { ApiError } from '@/shared/api/api-error';
import { GoalCard } from '@/features/goals/components/GoalCard';
import { GoalFormDialog } from '@/features/goals/components/GoalFormDialog';
import { useGoals } from '@/features/goals/hooks/useGoals';
import { useArchivedGoals } from '@/features/goals/hooks/useArchivedGoals';
import { useCreateGoal } from '@/features/goals/hooks/useCreateGoal';
import { useUpdateGoal } from '@/features/goals/hooks/useUpdateGoal';
import { useDeleteGoal } from '@/features/goals/hooks/useDeleteGoal';
import { useAddGoalProgress } from '@/features/goals/hooks/useAddGoalProgress';
import { useToday } from '@/features/today/hooks/useToday';
import { GoalDetailsDialog } from '@/features/goals/components/GoalDetailsDialog';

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
  const archivedGoalsQuery = useArchivedGoals();
  const todayQuery = useToday();

  const createMutation = useCreateGoal();
  const updateMutation = useUpdateGoal();
  const deleteMutation = useDeleteGoal();
  const { addProgress } = useAddGoalProgress();
  const [goalToView, setGoalToView] = useState<Goal | null>(null);

  const ramadanDay = todayQuery.data?.ramadanDay ?? null;

  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [formOpen, setFormOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | undefined>();
  const [goalToDelete, setGoalToDelete] = useState<Goal | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const currentGoalsQuery = activeTab === 'active' ? goalsQuery : archivedGoalsQuery;

  const goals = currentGoalsQuery.data ?? [];

  const isSaving = createMutation.isPending || updateMutation.isPending;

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
      if (!(error instanceof ApiError && error.code === 'VALIDATION_ERROR')) {
        setActionError(error instanceof Error ? error.message : t('goals.unableToSave'));
      }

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

  const handleArchive = async (goal: Goal) => {
    setActionError(null);

    try {
      await updateMutation.mutateAsync({
        id: goal.id,
        payload: {
          isArchived: !goal.isArchived,
        },
      });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('goals.unableToSave'));
    }
  };

  const handleAddProgress = (goal: Goal, amount: number) => {
    if (ramadanDay === null) return;

    addProgress(goal.id, ramadanDay, amount);
  };

  if (currentGoalsQuery.isPending) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 p-5 sm:p-8">
        <LoadingSkeleton count={3} />
      </main>
    );
  }

  if (currentGoalsQuery.isError) {
    return (
      <main className="mx-auto w-full max-w-5xl p-5 sm:p-8">
        <ErrorState
          title={t('goals.unableToLoad')}
          description={currentGoalsQuery.error.message}
          onRetry={() => {
            void currentGoalsQuery.refetch();
          }}
        />
      </main>
    );
  }

  return (
    <main
      dir={isArabic ? 'rtl' : 'ltr'}
      className="mx-auto min-h-full w-full max-w-5xl space-y-6 p-5 pb-10 sm:p-8"
    >
      <header className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[#f4f0df]">{t('goals.title')}</h1>

          <p className="text-sm text-[#a6b8ae]">{t('goals.subtitle')}</p>
        </div>
      </header>

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
        >
          {actionError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-1 rounded-xl bg-[#11302a] p-1 sm:max-w-md">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            aria-pressed={activeTab === 'active'}
            className={`min-h-11 flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'active'
                ? 'bg-[#d2a747] text-[#0a1c17]'
                : 'text-[#8da99f] hover:bg-[#21463c] hover:text-[#f4f0df]'
            }`}
          >
            {t('goals.active')}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('archived')}
            aria-pressed={activeTab === 'archived'}
            className={`min-h-11 flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'archived'
                ? 'bg-[#d2a747] text-[#0a1c17]'
                : 'text-[#8da99f] hover:bg-[#21463c] hover:text-[#f4f0df]'
            }`}
          >
            {t('goals.archived')}
          </button>
        </div>

        {activeTab === 'active' && (
          <Button
            type="button"
            onClick={openCreateForm}
            className="min-h-11 shrink-0 rounded-xl bg-[#d2a747] px-5 text-[#0a1c17] hover:bg-[#e2be69]"
          >
            <Plus className="size-4" />
            {t('goals.newGoal')}
          </Button>
        )}
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={activeTab === 'active' ? Target : Archive}
          title={activeTab === 'active' ? t('goals.emptyTitle') : t('goals.archivedEmptyTitle')}
          description={
            activeTab === 'active'
              ? t('goals.emptyDescription')
              : t('goals.archivedEmptyDescription')
          }
          {...(activeTab === 'active'
            ? {
                action: {
                  label: t('goals.addFirstGoal'),
                  onClick: openCreateForm,
                },
              }
            : {})}
        />
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              ramadanDay={ramadanDay}
              onEdit={openEditForm}
              onDelete={setGoalToDelete}
              onArchive={handleArchive}
              onAddProgress={handleAddProgress}
              onDetails={setGoalToView}
            />
          ))}
        </section>
      )}

      <GoalFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        isArabic={isArabic}
        initialValues={selectedGoal}
        onSubmit={handleSave}
        isPending={isSaving}
      />

      <GoalDetailsDialog
        goal={goalToView}
        open={goalToView !== null}
        onOpenChange={(open) => {
          if (!open) setGoalToView(null);
        }}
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
