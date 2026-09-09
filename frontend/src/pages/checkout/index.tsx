import { useState } from 'react';
import Link from 'next/link';
import { CreditCard, Smartphone, ShieldCheck, Lock } from 'lucide-react';
import CouponInput from '../../components/ui/CouponInput';
import { useCartStore, useAuthStore } from '../../lib/store';
import { ordersApi } from '../../axios/api';
import api from '../../axios/api';
import toast from 'react-hot-toast';

type PaymentMethod = 'card' | 'vodafone_cash';

export default function CheckoutPage() {
  const { items, totalPrice } = useCartStore();
  const { user } = useAuthStore();
  const [step, setStep] = useState<1 | 2>(1);
  
  // ضبط القيمة الافتراضية لرقم الهاتف لتفادي المشاكل مع الـ Backend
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
    <main className="min-h-screen bg-cream-50 pt-28 flex items-center justify-center">
      <div className="text-center">
        <p className="text-beige-600 mb-4">لازم تسجل دخول الأول</p>
        <Link href="/auth/login" className="btn-luxury">تسجيل الدخول</Link>
      </div>
    </main>
  );

  if (items.length === 0) return (
    <main className="min-h-screen bg-cream-50 pt-28 flex items-center justify-center">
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
    <main className="min-h-screen bg-cream-50 pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-10">
          <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2">Checkout</p>
          <h1 className="font-display text-3xl text-dark-800">إتمام الشراء</h1>
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {[{ n: 1, label: 'بيانات التوصيل' }, { n: 2, label: 'طريقة الدفع' }].map(({ n, label }, i) => (
            <div key={n} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${step >= n ? 'bg-dark-800 text-cream-100' : 'bg-cream-200 text-beige-500'}`}>{n}</div>
              <span className={`text-sm ${step >= n ? 'text-dark-700' : 'text-beige-400'}`}>{label}</span>
              {i < 1 && <div className={`w-12 h-px ${step > n ? 'bg-gold-400' : 'bg-cream-300'}`} />}
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-5 gap-10">
          <div className="md:col-span-3">

            {step === 1 && (
              <form onSubmit={handleAddressSubmit} className="space-y-5">
                <h2 className="text-sm tracking-widest uppercase text-dark-700 font-medium mb-4">بيانات التوصيل</h2>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">العنوان بالتفصيل</label>
                  <textarea rows={3} required value={form.shippingAddress}
                    onChange={(e) => setForm(f => ({ ...f, shippingAddress: e.target.value }))}
                    placeholder="مثال: ١٢ شارع النيل، المعادي، القاهرة"
                    className="w-full border border-cream-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-gold-400 resize-none" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">رقم الموبايل</label>
                  <input type="tel" required value={form.phone}
                    onChange={(e) => {
                      const val = e.target.value;
                      // منع مسح +20 بالكامل وإجبار الحفاظ عليها
                      if (val.startsWith('+20')) {
                        setForm(f => ({ ...f, phone: val }));
                      } else if (val === '') {
                        setForm(f => ({ ...f, phone: '+20' }));
                      }
                    }}
                    placeholder="+201012345678"
                    className="w-full border border-cream-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-gold-400" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">ملاحظات (اختياري)</label>
                  <input type="text" value={form.notes}
                    onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="مثال: اتصل قبل التوصيل"
                    className="w-full border border-cream-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-gold-400" />
                </div>
                <CouponInput
                  cartTotal={totalPrice()}
                  productIds={items.map(i => i.productId)}
                  applied={coupon}
                  onApply={setCoupon}
                />

                <button type="submit" disabled={loading} className="btn-luxury w-full disabled:opacity-60">
                  {loading ? 'جاري الحفظ...' : 'متابعة للدفع →'}
                </button>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-sm tracking-widest uppercase text-dark-700 font-medium mb-4">اختار طريقة الدفع</h2>

                {[
                  { value: 'card', icon: CreditCard, title: 'بطاقة ائتمان أو خصم', sub: 'Visa / Mastercard / Meeza', badges: ['VISA', 'MC', 'MEEZA'] },
                  { value: 'vodafone_cash', icon: Smartphone, title: 'محفظة إلكترونية', sub: 'فودافون كاش / اورنج كاش / اتصالات كاش', badges: [] },
                ].map(({ value, icon: Icon, title, sub, badges }) => (
                  <label key={value} className={`flex items-start gap-4 p-5 border-2 cursor-pointer transition-all ${paymentMethod === value ? 'border-gold-500 bg-amber-50/30' : 'border-cream-300 bg-white hover:border-cream-400'}`}>
                    <input type="radio" name="payment" value={value}
                      checked={paymentMethod === value}
                      onChange={() => setPaymentMethod(value as PaymentMethod)}
                      className="mt-1 accent-gold-500" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Icon size={18} className="text-dark-700" />
                        <span className="font-medium text-dark-800">{title}</span>
                      </div>
                      <p className="text-xs text-beige-500">{sub}</p>
                      {badges.length > 0 && (
                        <div className="flex gap-2 mt-2">
                          {badges.map(b => <span key={b} className="text-[10px] border border-cream-300 px-2 py-0.5 text-beige-500 tracking-wider">{b}</span>)}
                        </div>
                      )}
                    </div>
                  </label>
                ))}

                <div className="flex items-center gap-2 text-xs text-beige-500">
                  <Lock size={12} />
                  <span>الدفع آمن ومشفر بالكامل عن طريق Paymob</span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={() => setStep(1)} className="btn-outline flex-1 text-xs">← رجوع</button>
                  <button onClick={handlePayment} disabled={loading}
                    className="btn-luxury flex-1 disabled:opacity-60 flex items-center justify-center gap-2">
                    <ShieldCheck size={16} />
                    {loading ? 'جاري التوجيه...' : `ادفع ${grand.toLocaleString()} ج.م`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order summary */}
          <div className="md:col-span-2">
            <h2 className="text-sm tracking-widest uppercase text-dark-700 font-medium mb-5">ملخص الطلب</h2>
            <div className="space-y-3 mb-5">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 items-center">
                  <div className="w-14 h-14 bg-cream-200 flex-shrink-0 overflow-hidden relative">
                    {item.productImage && <img src={item.productImage} className="w-full h-full object-cover" />}
                    <span className="absolute -top-1 -left-1 w-5 h-5 bg-dark-800 text-cream-100 text-[10px] rounded-full flex items-center justify-center font-bold">{item.quantity}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-dark-800 truncate">{item.productNameAr}</p>
                    <p className="text-xs text-beige-500">{item.size} · {item.color}</p>
                  </div>
                  <span className="text-sm font-medium flex-shrink-0">{(item.price * item.quantity).toLocaleString()} ج.م</span>
                </div>
              ))}
            </div>
            <div className="gold-divider mb-4" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-beige-600"><span>المجموع</span><span>{subtotal.toLocaleString()} ج.م</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>خصم الكوبون ({coupon?.code})</span>
                  <span>- {discount.toLocaleString()} ج.م</span>
                </div>
              )}
              <div className="flex justify-between text-beige-600">
                <span>التوصيل</span>
                <span className={delivery === 0 ? 'text-green-600 font-medium' : ''}>{delivery === 0 ? '🎉 مجاني' : `${delivery} ج.م`}</span>
              </div>
              <div className="gold-divider" />
              <div className="flex justify-between font-medium text-dark-800">
                <span>الإجمالي</span>
                <span className="font-display text-xl">{grand.toLocaleString()} ج.م</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}