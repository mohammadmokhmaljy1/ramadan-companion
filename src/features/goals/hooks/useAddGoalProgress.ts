import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { updateGoalProgress } from '../api';
import type { Goal } from '../types';
import { goalsQueryKey } from './useGoals';

interface AddGoalProgressVariables {
  id: number;
  ramadanDay: number;
  value: number;
  previousProgressPercent: number;
}

interface ProgressQueue {
  confirmedValue: number;
  tail: Promise<unknown>;
  pendingCount: number;
}

const progressQueues = new Map<string, ProgressQueue>();

function getQueueKey(id: number, ramadanDay: number) {
  return `${id}:${ramadanDay}`;
}

function updateCachedProgress(goal: Goal, value: number): Goal {
  const difference = value - goal.todayValue;
  const todayValue = value;
  const totalValue = Math.max(0, goal.totalValue + difference);
  const currentValue = goal.type === 'DAILY' ? todayValue : totalValue;

  return {
    ...goal,
    todayValue,
    totalValue,
    progressPercent: Math.min(100, (currentValue / goal.targetValue) * 100),
  };
}

export function useAddGoalProgress() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const mutation = useMutation({
    mutationKey: ['goal-progress'],

    mutationFn: async ({ id, ramadanDay, value }: AddGoalProgressVariables) => {
      const queue = progressQueues.get(getQueueKey(id, ramadanDay));

      if (!queue) {
        throw new Error('Progress queue not found');
      }

      const currentRequest = queue.tail
        .catch(() => undefined)
        .then(async () => {
          const updatedGoal = await updateGoalProgress(id, ramadanDay, value);

          queue.confirmedValue = updatedGoal.todayValue;

          return updatedGoal;
        });

      queue.tail = currentRequest;

      return currentRequest;
    },

    onMutate: async ({ id, value }) => {
      await queryClient.cancelQueries({
        queryKey: goalsQueryKey,
      });

      queryClient.setQueryData<Goal[]>(goalsQueryKey, (currentGoals) =>
        currentGoals?.map((goal) => (goal.id === id ? updateCachedProgress(goal, value) : goal)),
      );
    },

    onSuccess: (updatedGoal, { previousProgressPercent }) => {
      if (
        updatedGoal.type === 'DAILY' &&
        previousProgressPercent < 100 &&
        updatedGoal.progressPercent >= 100
      ) {
        toast.success(t('goals.goalCompletedToday'));
      }
    },

    onError: (_error, { id, ramadanDay }) => {
      const queue = progressQueues.get(getQueueKey(id, ramadanDay));

      if (queue) {
        queryClient.setQueryData<Goal[]>(goalsQueryKey, (currentGoals) =>
          currentGoals?.map((goal) =>
            goal.id === id ? updateCachedProgress(goal, queue.confirmedValue) : goal,
          ),
        );
      }

      toast.error(t('goals.unableToUpdateProgress'));
    },

    onSettled: (_data, _error, { id, ramadanDay }) => {
      const queueKey = getQueueKey(id, ramadanDay);
      const queue = progressQueues.get(queueKey);

      if (queue) {
        queue.pendingCount -= 1;

        if (queue.pendingCount === 0) {
          progressQueues.delete(queueKey);
        }
      }

      if (
        queryClient.isMutating({
          mutationKey: ['goal-progress'],
        }) === 1
      ) {
        void queryClient.invalidateQueries({
          queryKey: goalsQueryKey,
        });
      }
    },
  });

  const addProgress = (id: number, ramadanDay: number, value: number) => {
    const goal = queryClient.getQueryData<Goal[]>(goalsQueryKey)?.find((item) => item.id === id);

    if (
      !goal ||
      !Number.isInteger(ramadanDay) ||
      ramadanDay < 1 ||
      ramadanDay > 30 ||
      !Number.isFinite(value) ||
      value <= 0
    ) {
      return;
    }

    const queueKey = getQueueKey(id, ramadanDay);

    let queue = progressQueues.get(queueKey);

    if (!queue) {
      queue = {
        confirmedValue: goal.todayValue,
        tail: Promise.resolve(),
        pendingCount: 0,
      };

      progressQueues.set(queueKey, queue);
    }

    queue.pendingCount += 1;

    mutation.mutate({
      id,
      ramadanDay,
      value,
      previousProgressPercent: goal.progressPercent,
    });
  };

  return {
    addProgress,
    isPending: mutation.isPending,
  };
}
