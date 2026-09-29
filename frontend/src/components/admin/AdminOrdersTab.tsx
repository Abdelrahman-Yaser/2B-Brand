import { useState } from 'react';
import { ChevronDown, Truck, X, MessageCircle, User, MapPin, Package, CheckSquare, Square } from 'lucide-react';
import api from '../../axios/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: 'pending',   label: 'انتظار',        color: 'bg-cream-200 text-beige-700' },
  { value: 'confirmed', label: 'تم التأكيد',    color: 'bg-blue-50 text-blue-700' },
  { value: 'shipped',   label: 'تم الشحن',      color: 'bg-amber-50 text-amber-700' },
  { value: 'delivered', label: 'تم التوصيل',    color: 'bg-green-50 text-green-700' },
  { value: 'cancelled', label: 'ملغي',          color: 'bg-red-50 text-red-600' },
];

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items?: any[];
  shippingAddress?: string;
  phone?: string;
  customerName?: string; // تمت الإضافة
  isContacted?: boolean; // تمت الإضافة
}

interface Props {
  orders: Order[];
  onRefresh: () => void;
}

export default function AdminOrdersTab({ orders, onRefresh }: Props) {
  const [updating, setUpdating] = useState<string | null>(null);
  const [modal, setModal] = useState<{ orderId: string; status: string } | null>(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [cancelReason, setCancelReason] = useState('');

  const getStatusInfo = (val: string) =>
    STATUS_OPTIONS.find((s) => s.value === val) || STATUS_OPTIONS[0];

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    if (newStatus === 'shipped' || newStatus === 'cancelled') {
      setTrackingNumber('');
      setCancelReason('');
      setModal({ orderId, status: newStatus });
      return;
    }
    await submitStatusUpdate(orderId, newStatus);
  };

  const submitStatusUpdate = async (
    orderId: string,
    status: string,
    tracking?: string,
    reason?: string,
  ) => {
    setUpdating(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, {
        status,
        ...(tracking ? { trackingNumber: tracking } : {}),
        ...(reason   ? { cancelReason: reason }     : {}),
      });
      toast.success(`تم تحديث الحالة ✉️ إيميل اتبعت للعميل`);
      onRefresh();
    } catch {
      toast.error('حدث خطأ في تحديث الحالة');
    } finally {
      setUpdating(null);
      setModal(null);
    }
  };

  // دالة لتحديث حالة "تم التواصل"
  const toggleContactStatus = async (orderId: string, currentStatus: boolean) => {
    try {
      // قم بإنشاء هذا المسار في الباك إند أو تعديله حسب المتاح لديك
      await api.put(`/orders/${orderId}/contact-status`, { isContacted: !currentStatus });
      toast.success(!currentStatus ? 'تم تأكيد التواصل مع العميل' : 'تم التراجع عن تأكيد التواصل');
      onRefresh();
    } catch {
      toast.error('حدث خطأ أثناء تحديث حالة التواصل');
    }
  };

  return (
    <>
      <div className="space-y-4">
        {orders.length === 0 && (
          <div className="text-center py-16 text-beige-400">مفيش طلبات لحد دلوقتي</div>
        )}

        {orders.map((order) => {
          const statusInfo = getStatusInfo(order.status);
          const totalItemsQuantity = order.items?.reduce((acc, item) => acc + (item.quantity || 1), 0) || 0;
          const whatsappNumber = order.phone ? order.phone.replace(/\+/g, '') : '';

          return (
            <div key={order.id} className="bg-white border border-cream-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
              
              {/* Header: Order Info & Status */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-100 pb-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-bold text-dark-800 text-lg">#{order.orderNumber || order.id.substring(0, 8).toUpperCase()}</p>
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusInfo.color}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                  <p className="text-xs text-beige-500">
                    {new Date(order.createdAt).toLocaleDateString('ar-EG', {
                      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  <span className="font-display text-dark-800 text-xl font-bold">
                    {Number(order.total).toLocaleString()} ج.م
                  </span>
                  {/* Status dropdown */}
                  <div className="relative">
                    <select
                      value={order.status}
                      disabled={updating === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="appearance-none border border-cream-300 bg-cream-50 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-gold-500 rounded cursor-pointer disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-beige-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Grid: Customer Details & Order Items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Customer Details */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <User size={16} className="text-gold-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-beige-500 mb-0.5">اسم العميل</p>
                      <p className="text-sm font-medium text-dark-800">{order.customerName || 'غير متوفر'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MessageCircle size={16} className="text-green-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-beige-500 mb-0.5">رقم الواتساب</p>
                      {order.phone ? (
                        <a 
                          href={`https://wa.me/${whatsappNumber}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-green-600 hover:underline flex items-center gap-1"
                          dir="ltr"
                        >
                          {order.phone}
                        </a>
                      ) : (
                        <p className="text-sm text-dark-800">غير متوفر</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin size={16} className="text-blue-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-beige-500 mb-0.5">عنوان التوصيل</p>
                      <p className="text-sm font-medium text-dark-800 leading-relaxed">{order.shippingAddress || 'غير متوفر'}</p>
                    </div>
                  </div>
                </div>

                {/* Items & Contact Action */}
                <div className="flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Package size={16} className="text-gold-500" />
                      <p className="text-sm font-medium text-dark-800">
                        محتويات الطلب <span className="text-beige-500">({totalItemsQuantity} قطع)</span>
                      </p>
                    </div>
                    {/* Item thumbnails */}
                    {order.items && order.items.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {order.items.slice(0, 6).map((item: any, i: number) => (
                          <div key={i} className="w-12 h-12 bg-white rounded-md border border-cream-200 overflow-hidden shrink-0 relative group">
                            {item.productImage && (
                              <img src={item.productImage} className="w-full h-full object-cover" title={`${item.productNameAr} - ${item.quantity} قطع`} />
                            )}
                            {item.quantity > 1 && (
                              <span className="absolute bottom-0 right-0 bg-dark-800/80 text-white text-[9px] px-1 rounded-tl">x{item.quantity}</span>
                            )}
                          </div>
                        ))}
                        {order.items.length > 6 && (
                          <div className="w-12 h-12 bg-white rounded-md border border-cream-200 flex items-center justify-center text-xs font-bold text-beige-500">
                            +{order.items.length - 6}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Contact Checkbox */}
                  <div className="bg-black text-white p-3 rounded-lg border border-cream-200 flex items-center justify-between">
                    <p className="text-sm font-medium text-dark-800">متابعة العميل</p>
                    <button 
                      onClick={() => toggleContactStatus(order.id, !!order.isContacted)}
                      className={`flex items-center gap-2 text-sm font-bold transition-colors ${order.isContacted ? 'text-green-600' : 'text-beige-400 hover:text-dark-700'}`}
                    >
                      {order.isContacted ? <CheckSquare size={18} /> : <Square size={18} />}
                      {order.isContacted ? 'تم التواصل' : 'لم يتم التواصل'}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* ── Modal for tracking / cancel reason ── */}
      {modal && (
        <div className="fixed inset-0 bg-dark-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-xl p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg text-dark-800">
                {modal.status === 'shipped' ? '📦 بيانات الشحن' : '✕ سبب الإلغاء'}
              </h3>
              <button onClick={() => setModal(null)} className="text-beige-400 hover:text-dark-700 transition-colors">
                <X size={20} />
              </button>
            </div>

            {modal.status === 'shipped' && (
              <div>
                <label className="block text-xs tracking-widest uppercase text-dark-600 mb-2 font-bold">
                  رقم التتبع (اختياري)
                </label>
                <div className="relative">
                  <Truck size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-beige-400" />
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="مثال: EG123456789"
                    className="w-full border border-cream-300 rounded-lg pr-10 pl-4 py-3 text-sm focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all"
                  />
                </div>
                <p className="text-xs text-beige-500 mt-2">
                  رقم التتبع سيتم إرساله للعميل عبر البريد الإلكتروني.
                </p>
              </div>
            )}

            {modal.status === 'cancelled' && (
              <div>
                <label className="block text-xs tracking-widest uppercase text-dark-600 mb-2 font-bold">
                  سبب الإلغاء (اختياري)
                </label>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="مثال: المنتج غير متوفر في المخزون"
                  className="w-full border border-cream-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 resize-none transition-all"
                />
              </div>
            )}

            <div className="flex gap-3 mt-8">
              <button
                onClick={() =>
                  submitStatusUpdate(
                    modal.orderId, modal.status,
                    modal.status === 'shipped'   ? trackingNumber  : undefined,
                    modal.status === 'cancelled' ? cancelReason    : undefined,
                  )
                }
                disabled={updating === modal.orderId}
                className={`flex-1 py-3 rounded-lg text-sm font-bold text-white transition-opacity disabled:opacity-60 ${modal.status === 'cancelled' ? 'bg-red-600 hover:bg-red-700' : 'bg-dark-900 hover:bg-black'}`}
              >
                {updating === modal.orderId ? 'جاري التحديث...' : 'تأكيد وحفظ'}
              </button>
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-lg text-sm font-bold border border-cream-300 text-dark-700 hover:bg-cream-50 transition-colors">
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}