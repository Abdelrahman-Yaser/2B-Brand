'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';  
import Link from 'next/link';
import { CheckCircle, Package } from 'lucide-react';
import { ordersApi } from '../../lib/api';

export default function PaymentSuccessPage() {
  const router = useRouter();
  const orderId = router.query.orderId as string | undefined;   // ← بدل searchParams.get('orderId')
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (orderId) {
      ordersApi.getOne(orderId)
        .then((res) => setOrder(res.data))
        .catch(() => {});
    }
  }, [orderId]);

  return (
    <main className="min-h-screen bg-cream-50 pt-28 pb-16 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-6 text-center">

        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-500" />
        </div>

        <h1 className="font-display text-3xl text-dark-800 mb-3">تم الدفع بنجاح! ✦</h1>
        <p className="text-beige-500 text-sm mb-2">شكراً لطلبك من LUXE</p>

        {order && (
          <div className="bg-cream-100 border border-cream-200 p-5 my-6 text-right">
            <div className="flex items-center gap-2 mb-3">
              <Package size={16} className="text-gold-500" />
              <span className="text-xs tracking-widest uppercase text-dark-700 font-medium">تفاصيل الطلب</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-beige-500">رقم الطلب</span>
                <span className="font-medium text-dark-800">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-beige-500">الإجمالي</span>
                <span className="font-medium text-dark-800">{Number(order.total).toLocaleString()} ج.م</span>
              </div>
              <div className="flex justify-between">
                <span className="text-beige-500">الحالة</span>
                <span className="text-green-600 font-medium">تم التأكيد ✓</span>
              </div>
            </div>
          </div>
        )}

        <div className="gold-divider my-6" />
        <p className="text-xs text-beige-400 mb-6">
          هيوصلك إيميل تأكيد قريباً. الطلب هيتشحن خلال ٢-٣ أيام عمل.
        </p>

        <div className="flex gap-3">
          <Link href="/account" className="btn-luxury flex-1 text-xs">طلباتي</Link>
          <Link href="/products" className="btn-outline flex-1 text-xs">متابعة التسوق</Link>
        </div>
      </div>
    </main>
  );
}