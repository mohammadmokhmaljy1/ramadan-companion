import { motion, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';

function Lantern({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 120" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="5" r="5" stroke="#D2A747" strokeWidth="2" />
      <path d="M32 10V20" stroke="#D2A747" strokeWidth="2" />
      <path d="M17 25L32 14L47 25" fill="#D2A747" />
      <path
        d="M14 28H50L54 75L32 91L10 75L14 28Z"
        fill="#B0862C"
        fillOpacity=".18"
        stroke="#D2A747"
        strokeWidth="2"
      />
      <path d="M19 31L16 73L32 84L48 73L45 31" stroke="#D2A747" strokeWidth="1.5" />
      <path d="M32 28V87" stroke="#D2A747" strokeWidth="1.5" />
      <ellipse cx="32" cy="55" rx="8" ry="13" fill="#E2BE69" />
      <path d="M22 91H42L37 103H27L22 91Z" fill="#B0862C" />
      <path d="M32 103V119" stroke="#D2A747" strokeWidth="2" />
    </svg>
  );
}

export default function SplashScreen() {
  const { t, i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const entranceTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.8, ease: 'easeOut' as const };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 50% 48%, #15503c 0%, #0b2b20 48%, #061810 100%)',
      }}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.45 }}
      role="status"
      aria-live="polite"
      aria-label={isArabic ? 'جارٍ تحميل التطبيق' : 'Loading application'}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Geometric background pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle, transparent 0 22px, rgba(210,167,71,.18) 23px 24px, transparent 25px), repeating-linear-gradient(45deg, transparent 0 42px, rgba(210,167,71,.08) 43px 44px, transparent 45px 84px)',
          backgroundSize: '240px 240px, 120px 120px',
          backgroundPosition: 'center, center',
        }}
      />

      {/* Hanging lanterns */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-52" aria-hidden="true">
        <Lantern className="absolute -top-2 left-[22%] h-28 w-14 opacity-80" />
        <Lantern className="absolute -top-1 left-[32%] h-36 w-16 opacity-90" />
        <Lantern className="absolute -top-1 right-[31%] h-44 w-20" />
        <Lantern className="absolute -top-2 right-[22%] h-28 w-14 opacity-80" />
      </div>

      {/* Center content */}
      <motion.div
        className="relative z-10 flex w-full max-w-xl flex-col items-center px-6 text-center"
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={entranceTransition}
      >
        {/* Crescent moon */}
        <motion.svg
          viewBox="0 0 100 100"
          className="text-gold-400 mb-5 h-24 w-24 scale-x-[-1] sm:mb-6 sm:h-28 sm:w-28"
          fill="currentColor"
          aria-hidden="true"
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  filter: [
                    'drop-shadow(0 0 8px #d2a74744)',
                    'drop-shadow(0 0 18px #d2a74777)',
                    'drop-shadow(0 0 8px #d2a74744)',
                  ],
                }
          }
          transition={
            prefersReducedMotion ? undefined : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <path
            d="
      M 65 9
      C 42 9, 24 27, 24 50
      C 24 73, 42 91, 65 91
      C 53 82, 45 67, 45 50
      C 45 33, 53 18, 65 9
      Z
    "
          />
        </motion.svg>

        <h1 className="text-gold-300 font-[Tajawal] text-4xl font-extrabold tracking-wide sm:text-5xl">
          {t('common.appName')}
        </h1>

        <p className="mt-6 text-sm font-medium text-[#afc3ba] sm:text-base">
          {isArabic
            ? 'جارٍ تحميل بياناتك ومواقيت اليوم...'
            : 'Loading your data and today’s prayer times...'}
        </p>

        {/* Decorative loading indicator */}
        <div
          className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-[#21463c] sm:w-60"
          aria-hidden="true"
        >
          <motion.div
            className="bg-gold-500 h-full w-[42%] rounded-full"
            initial={prefersReducedMotion ? false : { x: '-140%' }}
            animate={prefersReducedMotion ? { x: 0 } : { x: ['-140%', '140%'] }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
