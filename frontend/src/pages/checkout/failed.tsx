'use client';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { XCircle } from 'lucide-react';

export default function PaymentFailedPage() {
  const searchParams = useRouter();
  const orderId = searchParams.query.orderId as string | undefined;

  return (
    <main className="min-h-screen bg-cream-50 pt-28 pb-16 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-6 text-center">

        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle size={40} className="text-red-400" />
        </div>

        <h1 className="font-display text-3xl text-dark-800 mb-3">فشلت عملية الدفع</h1>
        <p className="text-beige-500 text-sm mb-6">حدث خطأ أثناء الدفع. الطلب اتحفظ وتقدر تحاول تاني.</p>

        <div className="bg-cream-100 border border-cream-200 p-4 mb-6">
          <p className="text-xs text-beige-500">الأسباب الشائعة:</p>
          <ul className="text-sm text-dark-700 mt-2 space-y-1 text-right">
            <li>• رصيد غير كافي في البطاقة</li>
            <li>• بيانات البطاقة غلط</li>
            <li>• تم رفض العملية من البنك</li>
            <li>• انتهت صلاحية جلسة الدفع</li>
          </ul>
        </div>

        <div className="gold-divider my-6" />

        <div className="flex gap-3">
          {orderId && (
            <Link href={`/checkout?retry=${orderId}`} className="btn-luxury flex-1 text-xs">
              حاول تاني
            </Link>
          )}
          <Link href="/account" className="btn-outline flex-1 text-xs">طلباتي</Link>
        </div>
      </div>
    </main>
  );
}
