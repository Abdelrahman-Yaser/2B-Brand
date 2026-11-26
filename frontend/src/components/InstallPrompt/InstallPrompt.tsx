
import React, { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    const dismissedAt = localStorage.getItem('pwa-install-dismissed');

    if (
      dismissedAt &&
      Date.now() - Number(dismissedAt) < 3 * 24 * 60 * 60 * 1000
    ) {
      return;
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice =
      /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    if (isIosDevice) {
      setIsIOS(true);
      setShowPrompt(true);
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      setShowPrompt(false);
    }

    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    localStorage.setItem('pwa-install-dismissed', String(Date.now()));
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div
      dir="rtl"
      className="
        fixed bottom-4 left-3 right-3 z-50 mx-auto
        max-w-[420px] md:hidden
        animate-[slideUp_.45s_ease-out]
      "
    >
      <div
        className="
          relative overflow-hidden rounded-[26px]
          border border-[#C5A46D]/25
          bg-[#171512] text-white
          shadow-[0_15px_60px_rgba(0,0,0,0.45)]
        "
      >
        {/* Decorative background */}
        <div className="pointer-events-none absolute -left-16 -top-20 h-48 w-48 rounded-full bg-[#C5A46D]/10 blur-3xl" />

        <div className="relative p-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3.5">
              {/* Brand Icon */}
              <div
                className="
                  flex h-[62px] w-[62px] shrink-0
                  items-center justify-center
                  rounded-2xl border border-[#C5A46D]/50
                  bg-gradient-to-br from-[#292319] to-[#11100E]
                  shadow-inner
                "
              >
                <span className="font-serif text-[29px] font-bold tracking-[-3px] text-[#D6B77E]">
                  2B
                </span>
              </div>

              <div className="pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[3px] text-[#C5A46D]">
                  2B CLOTHING
                </p>

                <h3 className="mt-1 text-[16px] font-bold text-[#F7F3EA]">
                  خليك أقرب لـ 2B
                </h3>

                <p className="mt-1 text-[11px] text-neutral-400">
                  NOT JUST CLOTHES.
                </p>
              </div>
            </div>

            {/* Close */}
            <button
              onClick={handleDismiss}
              aria-label="إغلاق"
              className="
                flex h-8 w-8 items-center justify-center
                rounded-full border border-white/10
                text-neutral-400 transition
                hover:border-[#C5A46D]/40 hover:text-white
              "
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  d="M18 6L6 18M6 6l12 12"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          {/* Divider */}
          <div className="my-5 h-px bg-gradient-to-l from-transparent via-[#C5A46D]/35 to-transparent" />

          {/* Content */}
          <div>
            <h4 className="text-[17px] font-bold text-white">
              {isIOS ? 'أضف 2B إلى شاشتك الرئيسية' : 'تجربة 2B تبدأ من شاشتك'}
            </h4>

            <p className="mt-2 text-[13px] leading-6 text-neutral-400">
              {isIOS
                ? 'ثبّت المتجر على موبايلك واستمتع بوصول أسرع لتجربتك المفضلة.'
                : 'ثبّت تطبيق 2B للوصول السريع للمنتجات وتجربة تسوق أسهل.'}
            </p>
          </div>

          {/* iOS instructions */}
          {isIOS ? (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C5A46D]/10 text-[#D6B77E]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-6 w-6"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    d="M12 15V3m0 0L8 7m4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div>
                <p className="text-xs font-bold text-white">
                  اضغط على زر المشاركة
                </p>
                <p className="mt-1 text-[11px] leading-5 text-neutral-400">
                  ثم اختر{' '}
                  <span className="font-bold text-[#D6B77E]">
                    Add to Home Screen
                  </span>
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex gap-3">
              <button
                onClick={handleDismiss}
                className="
                  flex-1 rounded-xl border border-white/10
                  py-3 text-sm font-medium text-neutral-400
                  transition hover:bg-white/5 hover:text-white
                "
              >
                لاحقاً
              </button>

              <button
                onClick={handleInstallClick}
                className="
                  flex-[1.5] rounded-xl
                  bg-gradient-to-l from-[#D9BD88] to-[#B9955D]
                  py-3 text-sm font-bold text-[#17130D]
                  shadow-[0_4px_18px_rgba(197,164,109,0.2)]
                  transition hover:brightness-110 active:scale-[0.98]
                "
              >
                تثبيت التطبيق
              </button>
            </div>
          )}

          {isIOS && (
            <button
              onClick={handleDismiss}
              className="mt-4 w-full py-2 text-xs text-neutral-500 transition hover:text-white"
            >
              ربما لاحقاً
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
