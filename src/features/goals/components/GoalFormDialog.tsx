import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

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

import type { Goal, CreateGoalPayload } from '../types';
import { GoalForm } from './GoalForm';

interface GoalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isArabic: boolean;
  initialValues?: Goal;
  onSubmit: (payload: CreateGoalPayload) => Promise<void>;
  isPending?: boolean;
}

export function GoalFormDialog({
  open,
  onOpenChange,
  initialValues,
  onSubmit,
  isPending = false,
}: GoalFormDialogProps) {
  const { t } = useTranslation();
  const [isMobile, setIsMobile] = useState(false);

  const isEditing = Boolean(initialValues);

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

  const title = isEditing ? t('goals.editGoal') : t('goals.addNewGoal');

  const description = t('goals.formDescription');

  const handleSubmit = async (payload: CreateGoalPayload) => {
    try {
      await onSubmit(payload);
      onOpenChange(false);
    } catch {
      // Keep the form open when saving fails.
    }
  };

  const formContent = (
    <GoalForm
      key={initialValues?.id ?? 'new-goal'}
      initialValues={initialValues}
      onSubmit={handleSubmit}
      onCancel={() => onOpenChange(false)}
      isPending={isPending}
    />
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="h-dvh [scrollbar-width:none] overflow-y-auto border-[#21463c] bg-[#11302a] text-[#f4efe1] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription className="text-[#afc3ba]">{description}</DrawerDescription>
          </DrawerHeader>

          <div className="px-4 pb-6">{formContent}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] [scrollbar-width:none] overflow-y-auto border-[#21463c] bg-[#11302a] text-[#f4efe1] [-ms-overflow-style:none] sm:max-w-lg [&::-webkit-scrollbar]:hidden">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-[#afc3ba]">{description}</DialogDescription>
        </DialogHeader>

        {formContent}
      </DialogContent>
    </Dialog>
  );
}
