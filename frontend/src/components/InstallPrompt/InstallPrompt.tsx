
import React, { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // 1. التأكد أن التطبيق غير مثبت بالفعل
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    // 2. التأكد أن المستخدم لم يغلق الإشعار مؤخراً (مثلاً خلال آخر 3 أيام)
    const dismissedAt = localStorage.getItem('pwa-install-dismissed');
    if (dismissedAt && Date.now() - Number(dismissedAt) < 3 * 24 * 60 * 60 * 1000) {
      return;
    }

    // 3. اكتشاف أجهزة iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);

    if (isIosDevice) {
      setIsIOS(true);
      setShowPrompt(true);
      return;
    }

    // 4. التقاط حدث التثبيت على أندرويد ومتصفحات كروميوم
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
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-4 text-white shadow-2xl md:hidden"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white font-bold text-black">
            2B
          </div>
          <div>
            <h3 className="text-sm font-bold">ثبّت تطبيق 2B على موبايلك</h3>
            {isIOS ? (
              <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                اضغط على زر المشاركة <span className="inline-block rounded bg-neutral-800 px-1.5 py-0.5 text-white">⎋</span> في الأسفل ثم اختر{' '}
                <strong className="text-white">إضافة إلى الشاشة الرئيسية</strong>.
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-neutral-300">
                تصفح أسرع ووصول مباشر للمتجر من شاشتك الرئيسية.
              </p>
            )}
          </div>
        </div>

        <button
          onClick={handleDismiss}
          aria-label="إغلاق"
          className="text-neutral-400 hover:text-white"
        >
          ✕
        </button>
      </div>

      {!isIOS && (
        <div className="mt-3 flex justify-end gap-2">
          <button
            onClick={handleDismiss}
            className="rounded-lg px-3 py-1.5 text-xs text-neutral-400 hover:text-white"
          >
            لاحقاً
          </button>
          <button
            onClick={handleInstallClick}
            className="rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-black transition hover:bg-neutral-200"
          >
            تثبيت الآن
          </button>
        </div>
      )}
    </div>
  );
}