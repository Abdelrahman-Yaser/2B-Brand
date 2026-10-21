import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuthStore } from '../../lib/store';
import { authApi } from '../../axios/api'; // تأكد من استدعاء الـ API

interface Props {
  children: React.ReactNode;
}

export default function AdminGuard({ children }: Props) {
  // جلبنا الـ token والـ logout بدلاً من الاعتماد على user.role
  const { token, logout } = useAuthStore(); 
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    // 1. فلترة سريعة: لو مفيش توكن أصلاً، اطرده لصفحة الدخول
    if (!token) {
      router.replace('/auth/login?redirect=/admin');
      return;
    }

    // 2. الفحص الأمني الحقيقي: نسأل السيرفر بناءً على التوكن المشفّر
    const verifyAdmin = async () => {
      try {
        const res = await authApi.getProfile(); // هذا المسار لا يمكن خداعه
        
        if (res.data.role === 'admin') {
          setOk(true); // أدمن حقيقي، اعرض له الصفحة
        } else {
          router.replace('/'); // مستخدم عادي يحاول التلاعب، اطرده للرئيسية
        }
      } catch (error) {
        // لو التوكن مسروق، منتهي، أو ملعوب فيه
        logout();
        router.replace('/auth/login');
      }
    };

    verifyAdmin();
  }, [token, router, logout]);

  // الـ UI الممتاز الخاص بك أثناء التحقق
  if (!ok) {
    return (
      <div className="min-h-screen bg-white text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs text-beige-400 tracking-widest">جاري التحقق أمنياً...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}