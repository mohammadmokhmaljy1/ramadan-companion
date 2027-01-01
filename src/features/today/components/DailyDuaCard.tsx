import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Copy, Hand } from 'lucide-react';

import type { Today } from '@/features/today/types';

interface DailyDuaCardProps {
  dua: Today['dua'];
}

export default function DailyDuaCard({ dua }: DailyDuaCardProps) {
  const { i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');

  if (!dua) {
    return (
      <article
        className="flex h-full flex-col gap-3 rounded-2xl border border-[#d2a747]/50 bg-[#332f1d] p-5"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-[#f4efe1]">
            {isArabic ? 'دعاء اليوم' : 'Daily Dua'}
          </h2>
          <Hand aria-hidden="true" className="size-5 text-[#e2be69]" />
        </div>

        <p className="text-sm leading-7 text-[#afc3ba]">
          {isArabic ? 'لا يوجد دعاء متاح لهذا اليوم حاليًا.' : 'No dua is available for today yet.'}
        </p>
      </article>
    );
  }

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) {
        throw new Error('Clipboard API is not available');
      }

      await navigator.clipboard.writeText(dua.text);

      toast.success(isArabic ? 'تم نسخ الدعاء بنجاح' : 'Dua copied successfully');
    } catch {
      toast.error(isArabic ? 'تعذر نسخ الدعاء' : 'Unable to copy dua');
    }
  };

  return (
    <article
      className="flex h-full flex-col gap-5 rounded-2xl border border-[#d2a747] bg-[#332f1d] p-5"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold text-[#f4efe1]">
          {isArabic ? 'دعاء اليوم' : 'Daily Dua'}
        </h2>

        <Hand aria-hidden="true" className="size-5 text-[#e2be69]" />
      </div>

      <p className="flex-1 text-center text-lg leading-9 text-[#e2be69]">{dua.text}</p>

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#81988d]">{dua.source ?? ''}</span>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg border border-[#d2a747]/50 px-3 py-2 text-sm text-[#e2be69] transition-colors hover:bg-[#d2a747]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2be69]"
        >
          <Copy aria-hidden="true" className="size-4" />
          {isArabic ? 'نسخ' : 'Copy'}
        </button>
      </div>
    </article>
  );
}
