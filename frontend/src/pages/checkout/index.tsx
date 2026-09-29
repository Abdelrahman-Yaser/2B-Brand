import { useState } from 'react';
import Link from 'next/link';
import { CreditCard, Smartphone, ShieldCheck, Lock, User, MapPin, Truck, ArrowRight, ArrowLeft, Wallet } from 'lucide-react';
import CouponInput from '../../components/ui/CouponInput';
import { useCartStore, useAuthStore } from '../../lib/store';
import api, { ordersApi } from '../../axios/api';
import toast from 'react-hot-toast';

// إضافة خيار الدفع عند الاستلام للأنواع المتاحة
type PaymentMethod = 'card' | 'vodafone_cash' | 'cash_on_delivery';

export default function CheckoutPage() {
  const { items, totalPrice, fetchCart } = useCartStore(); // قد تحتاج fetchCart لتحديث السلة بعد الدفع
  const { user } = useAuthStore();
  const [step, setStep] = useState<1 | 2>(1);
  
  // إزالة State و Postal Code من الفورم
  const [form, setForm] = useState({ 
    fullName: user?.name || '', 
    email: user?.email || '', 
    phone: '+20', 
    addressLine1: '', 
    addressLine2: '', 
    city: ''
  });
  
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [loading, setLoading] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discountAmount: number; freeShipping: boolean; message: string } | null>(null);

  const subtotal = totalPrice();
  const discount = coupon?.discountAmount || 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  
  // تثبيت التوصيل على 80 جنيه لعدم وجود خيارات أخرى
  const baseDelivery = 80;
  const delivery = (coupon?.freeShipping || afterDiscount >= 500) ? 0 : baseDelivery;
  const grand = afterDiscount + delivery;

  if (!user) return (
    <main className="min-h-screen bg-[#f9f8f6] pt-28 flex items-center justify-center">
      <div className="text-center">
        <p className="text-stone-600 mb-4">يجب تسجيل الدخول لإتمام الطلب</p>
        <Link href="/auth/login" className="bg-black text-white px-6 py-3 rounded-md hover:bg-stone-800 transition">تسجيل الدخول</Link>
      </div>
    </main>
  );

  if (items.length === 0) return (
    <main className="min-h-screen bg-[#f9f8f6] pt-28 flex items-center justify-center">
      <div className="text-center">
        <p className="text-stone-600 mb-4">عربة التسوق فارغة</p>
        <Link href="/products" className="bg-black text-white px-6 py-3 rounded-md hover:bg-stone-800 transition">تسوق الآن</Link>
      </div>
    </main>
  );

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.addressLine1.trim() || !form.city.trim()) { toast.error('يرجى إكمال بيانات العنوان الأساسية'); return; }
    if (!form.phone.trim() || form.phone === '+20') { toast.error('اكتب رقم الموبايل بشكل صحيح'); return; }
    
    // تعديل عنوان الشحن النهائي ليتجاهل المقاطعة والرمز البريدي
    const fullShippingAddress = `${form.addressLine1}, ${form.addressLine2 ? form.addressLine2 + ', ' : ''}${form.city}`;

    setLoading(true);
    try {
      const res = await ordersApi.checkout({ 
        shippingAddress: fullShippingAddress, 
        phone: form.phone, 
        notes: 'توصيل عادي', 
        couponCode: coupon?.code 
      });
      setCreatedOrderId(res.data.id);
      setStep(2);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    } finally { setLoading(false); }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      // التعامل مع الدفع عند الاستلام بدون توجيه لبوابة الدفع
      if (paymentMethod === 'cash_on_delivery') {
        // يمكنك هنا مناداة API لتأكيد طريقة الدفع أو تحديث حالة الطلب إذا لزم الأمر
        // await api.put(`/orders/${createdOrderId}/confirm-cod`);
        
        toast.success('تم تأكيد طلبك بنجاح! سيتم التوصيل قريباً.');
        setTimeout(() => {
          window.location.replace('/account'); // توجيه لصفحة الحساب لرؤية الطلب
        }, 1500);
        return;
      }

      // الدفع الإلكتروني (فيزا أو محافظ)
      const res = await api.post('/payment/initiate', { orderId: createdOrderId, method: paymentMethod });
      if (res.data.paymentUrl) {
        window.location.replace(res.data.paymentUrl); 
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'مشكلة في بدء عملية الدفع');
    } finally { setLoading(false); }
  };

  const InputLabel = ({ children, required }: { children: React.ReactNode, required?: boolean }) => (
    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
      {children} {required && <span className="text-red-500">*</span>}
    </label>
  );

  return (
    <main className="min-h-screen bg-[#f9f8f6] pt-28 pb-16 font-sans text-stone-800">
      <div className="max-w-6xl mx-auto px-4 lg:px-8">
        
        {/* Progress Tracker */}
        <div className="flex items-center gap-4 mb-8 text-sm font-medium">
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${step >= 1 ? 'bg-amber-700' : 'bg-stone-300'}`}>1</span>
            <span className={step >= 1 ? 'text-amber-800' : 'text-stone-400'}>Shipping</span>
          </div>
          <div className={`h-px w-16 ${step >= 2 ? 'bg-amber-700' : 'bg-stone-300'}`}></div>
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${step >= 2 ? 'bg-amber-700' : 'bg-stone-300'}`}>2</span>
            <span className={step >= 2 ? 'text-amber-800' : 'text-stone-400'}>Payment</span>
          </div>
          <div className="h-px w-16 bg-stone-300"></div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs text-white bg-stone-300">3</span>
            <span className="text-stone-400">Confirmation</span>
          </div>
        </div>

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-stone-800 mb-1">Checkout</h1>
          <p className="text-stone-500 text-sm">Complete your information to place order.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Left Column - Form area */}
          <div className="lg:col-span-2 space-y-6">
            {step === 1 ? (
              <form onSubmit={handleAddressSubmit} className="bg-white border border-stone-200 rounded-xl p-6 md:p-8 space-y-8 shadow-sm">
                
                {/* Contact Information */}
                <section>
                  <h2 className="text-base font-bold text-stone-800 flex items-center gap-2 mb-5">
                    <User size={18} /> Contact Information
                  </h2>
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <InputLabel required>Full Name</InputLabel>
                      <input type="text" required value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} placeholder="Enter your Full Name" className="w-full border border-stone-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition" />
                    </div>
                    <div>
                      <InputLabel required>Email Address</InputLabel>
                      <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Enter your Email Address" className="w-full border border-stone-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition" />
                    </div>
                    <div className="md:col-span-2">
                      <InputLabel required>Phone Number</InputLabel>
                      <div className="flex">
                        <span className="inline-flex items-center px-4 border border-r-0 border-stone-300 bg-stone-50 text-stone-600 sm:text-sm rounded-l-lg font-medium">
                          🇪🇬 +20
                        </span>
                        <input type="tel" required value={form.phone.replace('+20', '')} onChange={e => setForm({...form, phone: `+20${e.target.value}`})} placeholder="1012345678" className="flex-1 border border-stone-300 rounded-r-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition" />
                      </div>
                    </div>
                  </div>
                </section>

                <hr className="border-stone-100" />

                {/* Shipping Address - بدون State و Postal Code */}
                <section>
                  <h2 className="text-base font-bold text-stone-800 flex items-center gap-2 mb-5">
                    <MapPin size={18} /> Shipping Address
                  </h2>
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <InputLabel required>Address Line 1</InputLabel>
                      <input type="text" required value={form.addressLine1} onChange={e => setForm({...form, addressLine1: e.target.value})} placeholder="Street name, building, apartment" className="w-full border border-stone-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition" />
                    </div>
                    <div>
                      <InputLabel>Address Line 2 (Optional)</InputLabel>
                      <input type="text" value={form.addressLine2} onChange={e => setForm({...form, addressLine2: e.target.value})} placeholder="Landmark, etc." className="w-full border border-stone-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition" />
                    </div>
                    <div className="md:col-span-2">
                      <InputLabel required>City</InputLabel>
                      <select required value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="w-full border border-stone-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition bg-white">
                        <option value="">Select City</option>
                        <option value="Cairo">Cairo</option>
                        <option value="Giza">Giza</option>
                        <option value="Alexandria">Alexandria</option>
                      </select>
                    </div>
                  </div>
                </section>

                <hr className="border-stone-100" />

                {/* Delivery Options - تم إبقاء الخيار العادي فقط وحذف الـ Express */}
                <section>
                  <h2 className="text-base font-bold text-stone-800 flex items-center gap-2 mb-5">
                    <Truck size={18} /> Delivery Options
                  </h2>
                  <div>
                    <label className="flex items-center justify-between p-4 border border-amber-500 bg-amber-50/30 rounded-lg cursor-pointer transition-colors">
                      <div className="flex items-center gap-3">
                        <input type="radio" readOnly checked className="w-4 h-4 accent-amber-600" />
                        <div>
                          <p className="text-sm font-semibold text-stone-800">Standard Delivery</p>
                          <p className="text-xs text-stone-500">3-5 business days</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold">EGP 80</span>
                    </label>
                  </div>
                </section>

                {/* Actions */}
                <div className="pt-4 flex items-center justify-between">
                  <Link href="/cart" className="text-stone-500 hover:text-stone-800 text-sm font-medium flex items-center gap-2 transition">
                    <ArrowLeft size={16} /> Back to Cart
                  </Link>
                  <button type="submit" disabled={loading} className="bg-black text-white px-8 py-3 rounded-lg text-sm font-medium hover:bg-stone-800 transition flex items-center gap-2 disabled:opacity-70">
                    {loading ? 'Processing...' : 'Continue to Payment'} <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            ) : (
              /* Step 2: Payment Selection */
              <div className="bg-white border border-stone-200 rounded-xl p-6 md:p-8 space-y-6 shadow-sm">
                 <h2 className="text-xl font-bold text-stone-800 mb-6 border-b pb-4">Payment Method</h2>
                 <div className="space-y-4">
                  {[
                    { value: 'card', icon: CreditCard, title: 'Credit / Debit Card', sub: 'Visa / Mastercard / Meeza' },
                    { value: 'vodafone_cash', icon: Smartphone, title: 'Mobile Wallet', sub: 'Vodafone Cash / Etisalat' },
                    { value: 'cash_on_delivery', icon: Wallet, title: 'Cash on Delivery', sub: 'Pay at your doorstep' },
                  ].map(({ value, icon: Icon, title, sub }) => (
                    <label key={value} className={`flex items-start gap-4 p-5 border rounded-lg cursor-pointer transition-all ${paymentMethod === value ? 'border-amber-500 bg-amber-50/30' : 'border-stone-200 bg-white hover:border-stone-300'}`}>
                      <input type="radio" name="payment" value={value} checked={paymentMethod === value} onChange={() => setPaymentMethod(value as PaymentMethod)} className="mt-1 accent-amber-600" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon size={18} className="text-stone-700" />
                          <span className="font-semibold text-stone-800">{title}</span>
                        </div>
                        <p className="text-xs text-stone-500">{sub}</p>
                      </div>
                    </label>
                  ))}
                 </div>
                 <div className="pt-6 flex gap-4">
                  <button onClick={() => setStep(1)} className="px-6 py-3 border border-stone-300 rounded-lg text-sm font-medium hover:bg-stone-50 transition">Back</button>
                  <button onClick={handlePayment} disabled={loading} className="flex-1 bg-black text-white px-8 py-3 rounded-lg text-sm font-medium hover:bg-stone-800 transition flex items-center justify-center gap-2 disabled:opacity-70">
                    <ShieldCheck size={18} />
                    {loading ? 'Processing...' : (paymentMethod === 'cash_on_delivery' ? 'Confirm Order' : `Pay EGP ${grand.toLocaleString()}`)}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-[#faf8f5] border border-[#e8e4dc] rounded-xl p-6 sticky top-28">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-stone-800">Order Summary</h3>
                <span className="text-xs font-medium text-stone-500">{items.length} items</span>
              </div>

              <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 items-start">
                    <div className="w-16 h-16 bg-white border border-stone-200 rounded-lg flex-shrink-0 overflow-hidden relative">
                      {item.productImage && <img src={item.productImage} className="w-full h-full object-cover" alt={item.productNameEn} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-stone-800 truncate">{item.productNameEn || item.productNameAr}</p>
                      <p className="text-xs text-stone-500 mt-1">{item.size} / {item.color}</p>
                      <p className="text-xs text-stone-500">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-bold text-stone-800 flex-shrink-0">EGP {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="mb-6">
                <CouponInput cartTotal={totalPrice()} productIds={items.map(i => i.productId)} applied={coupon} onApply={setCoupon} />
              </div>

              <div className="space-y-3 text-sm text-stone-600 mb-6 border-t border-[#e8e4dc] pt-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-stone-800">EGP {subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({coupon?.code})</span>
                    <span>- EGP {discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-medium text-stone-800">{delivery === 0 ? 'Free' : `EGP ${delivery}`}</span>
                </div>
              </div>

              <div className="flex justify-between items-center text-lg font-bold text-stone-800 border-t border-stone-300 pt-4 mb-6">
                <span>Total</span>
                <span>EGP {grand.toLocaleString()}</span>
              </div>

              {/* Security Banner */}
              <div className="bg-[#f0ece1] rounded-lg p-4 flex items-start gap-3">
                <Lock size={18} className="text-amber-800 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-stone-800 mb-1">Your information is secure and encrypted.</p>
                  <p className="text-xs text-stone-600">We never share your data with third parties.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}