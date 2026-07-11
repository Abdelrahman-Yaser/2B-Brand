// 'use client';
import { useState } from 'react';
import Link from 'next/link';
import SeoHead from '../../components/seo/SeoHead';
import { useRouter } from 'next/router';
import { useAuthStore } from '../../lib/store';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const { register, isLoading } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) { toast.error('كلمة المرور لازم تكون 8 أحرف على الأقل'); return; }
    try {
      await register(form);
      toast.success('تم إنشاء الحساب بنجاح ✦');
      router.push('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    }
  };

  return (
    <>
      <SeoHead title="إنشاء حساب | LUXE" description="أنشئ حسابك الآن واستمتع بأفضل تجربة تسوق في مصر" url="/auth/register" noindex={true} />
    <main className="min-h-screen bg-cream-50 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <Link href="/" className="font-display text-3xl font-bold tracking-[0.3em] text-dark-800">LUXE</Link>
          <div className="gold-divider mt-4 mb-6" />
          <h1 className="text-xl font-medium text-dark-700">إنشاء حساب جديد</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { key: 'name', label: 'الاسم', type: 'text', placeholder: 'الاسم بالكامل' },
            { key: 'email', label: 'البريد الإلكتروني', type: 'email', placeholder: 'example@email.com' },
            { key: 'password', label: 'كلمة المرور', type: 'password', placeholder: '8 أحرف على الأقل' },
            { key: 'phone', label: 'رقم الموبايل (اختياري)', type: 'tel', placeholder: '01012345678' },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">{label}</label>
              <input
                type={type}
                required={key !== 'phone'}
                value={(form as any)[key]}
                onChange={(e) => setForm(f => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full border border-cream-300 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:border-gold-400 transition-colors"
              />
            </div>
          ))}

          <button type="submit" disabled={isLoading} className="btn-luxury w-full mt-2 disabled:opacity-60">
            {isLoading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
          </button>
        </form>

        <div className="gold-divider my-8" />
        <p className="text-center text-sm text-beige-600">
          عندك حساب؟{' '}
          <Link href="/auth/login" className="text-gold-500 hover:text-gold-600 font-medium transition-colors">
            سجل دخول
          </Link>
        </p>
      </div>
    </main>
    </>
  );
}