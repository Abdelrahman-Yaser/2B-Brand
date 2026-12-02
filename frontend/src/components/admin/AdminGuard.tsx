
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuthStore } from '../../lib/store';
import { authApi } from '../../axios/api';

interface Props {
  children: React.ReactNode;
}

export default function AdminGuard({ children }: Props) {
  const { token, logout, hasHydrated } = useAuthStore();
const [verificationError, setVerificationError] = useState<string | null>(null);
  const router = useRouter();

  const [ok, setOk] = useState(false);

  useEffect(() => {
    // انتظر انتهاء Zustand Hydration
    setVerificationError(null);
    if (!hasHydrated) return;

    let active = true;

    setOk(false);

    // بعد انتهاء Hydration فقط نتحقق من وجود Token
    if (!token) {
      router.replace(
        `/auth/login?redirect=${encodeURIComponent(router.asPath)}`
      );
      return;
    }

    const verifyAdmin = async () => {
      try {
        const res = await authApi.getProfile();

        if (!active) return;

        if (res.data.role === 'admin') {
          setOk(true);
        } else {
          router.replace('/');
        }
      }catch (error: any) {
  if (!active) return;

  const status = error.response?.status;

  if (status === 401) {
    logout();
    router.replace('/auth/login');
    return;
  }

  if (status === 403) {
    router.replace('/');
    return;
  }

  console.error('Admin verification failed:', error);
  setVerificationError('تعذر الاتصال بالسيرفر. حاول مرة أخرى.');
}
    };

    verifyAdmin();

    return () => {
      active = false;
    };

  }, [hasHydrated, token, router, logout]);

  // Loading أثناء استعادة البيانات والتحقق من السيرفر
  if (!hasHydrated || !ok) {
    return (
      <div className="min-h-screen bg-white text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />

          <p className="text-xs text-beige-400 tracking-widest">
            جاري التحقق أمنياً...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
