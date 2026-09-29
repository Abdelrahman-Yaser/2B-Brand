import { useState } from 'react';
import Link from 'next/link';
import {
  CreditCard, Smartphone, ShieldCheck, Lock,
  User, MapPin, Truck, ArrowLeft, ArrowRight, Package,
} from 'lucide-react';
import CouponInput from '../../components/ui/CouponInput';
import { useCartStore, useAuthStore } from '../../lib/store';
import api, { ordersApi } from '../../axios/api';
import toast from 'react-hot-toast';

type PaymentMethod = 'card' | 'vodafone_cash';

export default function CheckoutPage() {
  const { items, totalPrice } = useCartStore();
  const { user } = useAuthStore();
  const [step, setStep] = useState<1 | 2>(1);

  const [form, setForm] = useState({ shippingAddress: '', phone: '+20', notes: '' });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [loading, setLoading] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discountAmount: number; freeShipping: boolean; message: string } | null>(null);

  const subtotal = totalPrice();
  const discount = coupon?.discountAmount || 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const delivery = (coupon?.freeShipping || afterDiscount >= 500) ? 0 : 30;
  const grand = afterDiscount + delivery;

  if (!user) return (
    <main className="min-h-screen bg-white pt-28 flex items-center justify-center">
      <div className="text-center">
        <p className="text-beige-600 mb-4">لازم تسجل دخول الأول</p>
        <Link href="/auth/login" className="btn-luxury">تسجيل الدخول</Link>
      </div>
    </main>
  );

  if (items.length === 0) return (
    <main className="min-h-screen bg-white pt-28 flex items-center justify-center">
      <div className="text-center">
        <p className="text-beige-600 mb-4">السلة فاضية</p>
        <Link href="/products" className="btn-luxury">تسوق دلوقتي</Link>
      </div>
    </main>
  );

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.shippingAddress.trim()) { toast.error('اكتب عنوان التوصيل'); return; }
    if (!form.phone.trim() || form.phone === '+20') { toast.error('اكتب رقم الموبايل بشكل صحيح'); return; }

    setLoading(true);
    try {
      const res = await ordersApi.checkout({ ...form, couponCode: coupon?.code });
      setCreatedOrderId(res.data.id);
      setStep(2);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    } finally { setLoading(false); }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const res = await api.post('/payment/initiate', { orderId: createdOrderId, method: paymentMethod });
      if (res.data.paymentUrl) {
        window.location.replace(res.data.paymentUrl);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'فيه مشكلة في الدفع');
    } finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-white pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-6">

        <div className="mb-8">
          <h1 className="font-display text-3xl text-dark-900">إتمام الشراء</h1>
          <p className="text-beige-500 text-sm mt-1">كمّل بياناتك عشان نوصّلك الطلب</p>
        </div>

        {/* Stepper */}
        <div className="flex items-center gap-3 mb-10">
          {[
            { n: 1, label: 'بيانات التوصيل' },
            { n: 2, label: 'الدفع' },
          ].map(({ n, label }, i, arr) => (
            <div key={n} className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    step >= n ? 'bg-gold-500 text-white' : 'bg-cream-300 text-beige-500'
                  }`}
                >
                  {n}
                </div>
                <span className={`text-sm ${step >= n ? 'text-dark-800 font-medium' : 'text-beige-400'}`}>
                  {label}
                </span>
              </div>
              {i < arr.length - 1 && (
                <div className={`w-16 h-px border-t-2 border-dashed ${step > n ? 'border-gold-400' : 'border-cream-300'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-5 gap-8 items-start">

          {/* Left: form card */}
          <div className="md:col-span-3 bg-white border border-cream-200 rounded-lg p-6 md:p-8">
            {step === 1 && (
              <form onSubmit={handleAddressSubmit} className="space-y-8">

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                      <User size={15} className="text-dark-700" />
                    </div>
                    <h2 className="text-sm font-medium text-dark-800">بيانات التواصل</h2>
                  </div>

                  <label className="block text-xs text-beige-500 mb-1.5">
                    رقم الموبايل <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel" required value={form.phone}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.startsWith('+20')) setForm(f => ({ ...f, phone: val }));
                      else if (val === '') setForm(f => ({ ...f, phone: '+20' }));
                    }}
                    placeholder="+201012345678"
                    className="w-full border border-cream-300 rounded-md bg-white px-4 py-3 text-sm focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-200"
                  />
                </div>

                <div className="border-t border-dashed border-cream-300" />

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                      <MapPin size={15} className="text-dark-700" />
                    </div>
                    <h2 className="text-sm font-medium text-dark-800">عنوان التوصيل</h2>
                  </div>

                  <label className="block text-xs text-beige-500 mb-1.5">العنوان بالتفصيل</label>
                  <textarea
                    rows={3} required value={form.shippingAddress}
                    onChange={(e) => setForm(f => ({ ...f, shippingAddress: e.target.value }))}
                    placeholder="مثال: ١٢ شارع النيل، المعادي، القاهرة"
                    className="w-full border border-cream-300 rounded-md bg-white px-4 py-3 text-sm focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-200 resize-none"
                  />
                </div>

                <div className="border-t border-dashed border-cream-300" />

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                      <Truck size={15} className="text-dark-700" />
                    </div>
                    <h2 className="text-sm font-medium text-dark-800">ملاحظات التوصيل</h2>
                  </div>

                  <input
                    type="text" value={form.notes}
                    onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="مثال: اتصل قبل التوصيل (اختياري)"
                    className="w-full border border-cream-300 rounded-md bg-white px-4 py-3 text-sm focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-200"
                  />
                </div>

                <CouponInput
                  cartTotal={totalPrice()}
                  productIds={items.map(i => i.productId)}
                  applied={coupon}
                  onApply={setCoupon}
                />

                <div className="flex items-center justify-between pt-2">
                  <Link href="/products" className="text-sm text-beige-500 hover:text-dark-700 flex items-center gap-1.5 transition-colors">
                    <ArrowRight size={14} /> رجوع للتسوق
                  </Link>
                  <button
                    type="submit" disabled={loading}
                    className="bg-dark-900 text-white rounded-full px-8 py-3 text-sm font-medium hover:bg-dark-800 transition-colors disabled:opacity-60 flex items-center gap-2"
                  >
                    {loading ? 'جاري الحفظ...' : 'متابعة للدفع'}
                    {!loading && <ArrowLeft size={15} />}
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                    <CreditCard size={15} className="text-dark-700" />
                  </div>
                  <h2 className="text-sm font-medium text-dark-800">اختار طريقة الدفع</h2>
                </div>

                <div className="space-y-3">
                  {[
                    { value: 'card', icon: CreditCard, title: 'بطاقة ائتمان أو خصم', sub: 'Visa / Mastercard / Meeza', badges: ['VISA', 'MC', 'MEEZA'] },
                    { value: 'vodafone_cash', icon: Smartphone, title: 'محفظة إلكترونية', sub: 'فودافون كاش / اورنج كاش / اتصالات كاش', badges: [] as string[] },
                  ].map(({ value, icon: Icon, title, sub, badges }) => (
                    <label
                      key={value}
                      className={`flex items-start gap-4 p-4 border rounded-lg cursor-pointer transition-all ${
                        paymentMethod === value ? 'border-gold-500 bg-gold-100/30 ring-1 ring-gold-200' : 'border-cream-300 bg-white hover:border-cream-400'
                      }`}
                    >
                      <input
                        type="radio" name="payment" value={value}
                        checked={paymentMethod === value}
                        onChange={() => setPaymentMethod(value as PaymentMethod)}
                        className="mt-1 accent-gold-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon size={17} className="text-dark-700" />
                          <span className="font-medium text-sm text-dark-800">{title}</span>
                        </div>
                        <p className="text-xs text-beige-500">{sub}</p>
                        {badges.length > 0 && (
                          <div className="flex gap-2 mt-2">
                            {badges.map(b => (
                              <span key={b} className="text-[10px] border border-cream-300 rounded px-2 py-0.5 text-beige-500 tracking-wider">
                                {b}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </label>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-beige-500 bg-white rounded-md p-3">
                  <ShieldCheck size={14} className="text-gold-500 flex-shrink-0" />
                  <span>بياناتك آمنة ومشفّرة بالكامل — الدفع عن طريق Paymob</span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={() => setStep(1)} className="flex-1 border border-cream-300 rounded-full py-3 text-sm text-dark-700 hover:bg-white transition-colors flex items-center justify-center gap-2">
                    <ArrowRight size={14} /> رجوع
                  </button>
                  <button
                    onClick={handlePayment} disabled={loading}
                    className="flex-1 bg-dark-900 text-white rounded-full py-3 text-sm font-medium hover:bg-dark-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <Lock size={14} />
                    {loading ? 'جاري التوجيه...' : `ادفع ${grand.toLocaleString()} ج.م`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: order summary card */}
          <div className="md:col-span-2">
            <div className="bg-white border border-cream-200 rounded-lg p-6 sticky top-24">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-medium text-dark-800">ملخص الطلب</h2>
                <span className="text-xs text-beige-400 bg-white rounded-full px-2.5 py-1">
                  {items.length} منتج
                </span>
              </div>

              <div className="space-y-4 mb-5">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 items-center">
                    <div className="w-14 h-14 rounded-md bg-white flex-shrink-0 overflow-hidden border border-cream-200">
                      {item.productImage && (
                        <img src={item.productImage} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-dark-800 truncate">{item.productNameAr}</p>
                      <p className="text-xs text-beige-500">{item.size} / {item.color} · الكمية: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-medium text-dark-800 flex-shrink-0">
                      {(item.price * item.quantity).toLocaleString()} ج.م
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-cream-300 pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-beige-500">
                  <span>المجموع الفرعي</span>
                  <span>{subtotal.toLocaleString()} ج.م</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>خصم الكوبون ({coupon?.code})</span>
                    <span>- {discount.toLocaleString()} ج.م</span>
                  </div>
                )}

                <div className="flex justify-between text-beige-500">
                  <span>التوصيل</span>
                  <span className={delivery === 0 ? 'text-green-600 font-medium' : ''}>
                    {delivery === 0 ? 'مجاني' : `${delivery} ج.م`}
                  </span>
                </div>

                <div className="border-t border-cream-200 pt-3 flex justify-between items-baseline">
                  <span className="text-dark-800 font-medium">الإجمالي</span>
                  <span className="font-display text-2xl text-dark-900">{grand.toLocaleString()} ج.م</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-beige-400 mt-5 bg-white rounded-md p-3">
                <Package size={13} className="flex-shrink-0" />
                <span>بياناتك محفوظة وآمنة، وما بنشاركهاش مع أي جهة تانية</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}