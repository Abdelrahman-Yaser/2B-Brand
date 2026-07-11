// 'use client';
// import { useState } from 'react';
// import Link from 'next/link';
// import SeoHead from '../../components/seo/SeoHead';
// import { useRouter } from 'next/router';   // ← التغيير الوحيد المهم هنا
// import { Eye, EyeOff } from 'lucide-react';
// import { useAuthStore } from '../../lib/store';
// import toast from 'react-hot-toast';

// export default function LoginPage() {
//   const [form, setForm] = useState({ email: '', password: '' });
//   const [showPass, setShowPass] = useState(false);
//   const { login, isLoading } = useAuthStore();
//   const router = useRouter();
//   const redirect = typeof window !== 'undefined'
//     ? new URLSearchParams(window.location.search).get('redirect') || '/'
//     : '/';

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await login(form.email, form.password);
//       toast.success('أهلاً بك في LUXE ✦');
//       router.push(redirect);
//     } catch (err: any) {
//       toast.error(err.response?.data?.message || 'حدث خطأ');
//     }
//   };

//   return (
//     <>
//       <SeoHead title="تسجيل الدخول | LUXE" description="سجل دخولك في متجر LUXE Fashion Store" url="/auth/login" noindex={true} />
//     <main className="min-h-screen bg-cream-50 flex items-center justify-center px-6">
//         <div className="w-full max-w-sm">
//         <div className="text-center mb-10">
//           <Link href="/" className="font-display text-3xl font-bold tracking-[0.3em] text-dark-800">
//             LUXE
//           </Link>
//           <div className="gold-divider mt-4 mb-6" />
//           <h1 className="text-xl font-medium text-dark-700">تسجيل الدخول</h1>
//         </div>

//         <form onSubmit={handleSubmit} className="space-y-4">
//           <div>
//             <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">البريد الإلكتروني</label>
//             <input
//               type="email" required value={form.email}
//               onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
//               placeholder="example@email.com"
//               className="w-full border border-cream-300 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:border-gold-400 transition-colors"
//             />
//           </div>

//           <div>
//             <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">كلمة المرور</label>
//             <div className="relative">
//               <input
//                 type={showPass ? 'text' : 'password'} required value={form.password}
//                 onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
//                 placeholder="••••••••"
//                 className="w-full border border-cream-300 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:border-gold-400 transition-colors pl-10"
//               />
//               <button type="button" onClick={() => setShowPass(!showPass)}
//                 className="absolute left-3 top-1/2 -translate-y-1/2 text-beige-400">
//                 {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
//               </button>
//             </div>
//           </div>

//           <button type="submit" disabled={isLoading}
//             className="btn-luxury w-full mt-2 disabled:opacity-60">
//             {isLoading ? 'جاري الدخول...' : 'دخول'}
//           </button>
//         </form>

//         <div className="gold-divider my-8" />

//         <p className="text-center text-sm text-beige-600">
//           مش عندك حساب؟{' '}
//           <Link href="/auth/register" className="text-gold-500 hover:text-gold-600 font-medium transition-colors">
//             سجل دلوقتي
//           </Link>
//         </p>
//       </div>
//     </main>
//     </>
//   );
// }



import { useState } from 'react';
import Link from 'next/link';
import SeoHead from '../../components/seo/SeoHead';
import { useRouter } from 'next/router'; // الاستيراد الصحيح
import { Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../../lib/store';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const { login, isLoading } = useAuthStore();
  const router = useRouter();

  // جلب مسار التوجيه بأمان باستخدام router.query الخاص بـ Next.js
  const redirect = (router.query.redirect as string) || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      toast.success('أهلاً بك في LUXE ✦');
      router.push(redirect); // التوجيه سيتم بسلاسة الآن
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    }
  };

  return (
    <>
      <SeoHead title="تسجيل الدخول | LUXE" description="سجل دخولك في متجر LUXE Fashion Store" url="/auth/login" noindex={true} />
      <main className="min-h-screen bg-cream-50 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-10">
            <Link href="/" className="font-display text-3xl font-bold tracking-[0.3em] text-dark-800">
              LUXE
            </Link>
            <div className="gold-divider mt-4 mb-6" />
            <h1 className="text-xl font-medium text-dark-700">تسجيل الدخول</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">البريد الإلكتروني</label>
              <input
                type="email" required value={form.email}
                onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="example@email.com"
                className="w-full border border-cream-300 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:border-gold-400 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">كلمة المرور</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'} required value={form.password}
                  onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full border border-cream-300 bg-cream-50 px-4 py-3 text-sm focus:outline-none focus:border-gold-400 transition-colors pl-10"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-beige-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading}
              className="btn-luxury w-full mt-2 disabled:opacity-60">
              {isLoading ? 'جاري الدخول...' : 'دخول'}
            </button>
          </form>

          <div className="gold-divider my-8" />

          <p className="text-center text-sm text-beige-600">
            مش عندك حساب؟{' '}
            <Link href="/auth/register" className="text-gold-500 hover:text-gold-600 font-medium transition-colors">
              سجل دلوقتي
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}