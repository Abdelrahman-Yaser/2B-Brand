'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuthStore } from '../../lib/store';

interface Props {
  children: React.ReactNode;
}

export default function AdminGuard({ children }: Props) {
  const { user }   = useAuthStore();
  const router     = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    // Not logged in → login
    if (!user) {
      router.replace('/auth/login?redirect=/admin');
      return;
    }
    // Logged in but not admin → home
    if (user.role !== 'admin') {
      router.replace('/');
      return;
    }
    setOk(true);
  }, [user]);

  // Show nothing while checking (avoids flash of admin content)
  if (!ok) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs text-beige-400 tracking-widest">جاري التحقق...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
