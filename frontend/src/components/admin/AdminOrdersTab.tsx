'use client';
import { useState } from 'react';
import { ChevronDown, Truck, X } from 'lucide-react';
import api from '../../lib/api';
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
    // If shipping → ask for tracking number; if cancelling → ask for reason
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

  return (
    <>
      <div className="space-y-3">
        {orders.length === 0 && (
          <div className="text-center py-16 text-beige-400">مفيش طلبات لحد دلوقتي</div>
        )}

        {orders.map((order) => {
          const statusInfo = getStatusInfo(order.status);
          return (
            <div key={order.id} className="bg-cream-100 border border-cream-200 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">

                {/* Order info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="font-medium text-dark-800">{order.orderNumber}</p>
                    <span className={`text-xs px-3 py-1 ${statusInfo.color}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                  <p className="text-xs text-beige-500 mt-1">
                    {new Date(order.createdAt).toLocaleDateString('ar-EG', {
                      year: 'numeric', month: 'long', day: 'numeric',
                    })}
                    {order.phone && ` · ${order.phone}`}
                  </p>
                  {order.shippingAddress && (
                    <p className="text-xs text-beige-400 mt-0.5 truncate max-w-xs">
                      📍 {order.shippingAddress}
                    </p>
                  )}
                  {/* Item thumbnails */}
                  {order.items && order.items.length > 0 && (
                    <div className="flex gap-1.5 mt-2">
                      {order.items.slice(0, 5).map((item: any, i: number) => (
                        <div key={i} className="w-8 h-8 bg-cream-200 overflow-hidden flex-shrink-0">
                          {item.productImage && (
                            <img src={item.productImage} className="w-full h-full object-cover" />
                          )}
                        </div>
                      ))}
                      {order.items.length > 5 && (
                        <div className="w-8 h-8 bg-cream-200 flex items-center justify-center text-[10px] text-beige-500">
                          +{order.items.length - 5}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: price + status selector */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  <span className="font-display text-dark-800 text-lg">
                    {Number(order.total).toLocaleString()} ج.م
                  </span>

                  {/* Status dropdown */}
                  <div className="relative">
                    <select
                      value={order.status}
                      disabled={updating === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="appearance-none border border-cream-300 bg-cream-50 pl-8 pr-3 py-2 text-xs focus:outline-none focus:border-gold-400 cursor-pointer disabled:opacity-50"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    <ChevronDown size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-beige-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Modal for tracking / cancel reason ── */}
      {modal && (
        <div className="fixed inset-0 bg-dark-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-cream-50 w-full max-w-sm p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-lg text-dark-800">
                {modal.status === 'shipped' ? '📦 بيانات الشحن' : '✕ سبب الإلغاء'}
              </h3>
              <button onClick={() => setModal(null)} className="text-beige-400 hover:text-dark-700">
                <X size={18} />
              </button>
            </div>

            {modal.status === 'shipped' && (
              <div>
                <label className="block text-xs tracking-widest uppercase text-dark-600 mb-2">
                  رقم التتبع (اختياري)
                </label>
                <div className="relative">
                  <Truck size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-beige-400" />
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="مثال: EG123456789"
                    className="w-full border border-cream-300 bg-white pr-10 pl-4 py-3 text-sm focus:outline-none focus:border-gold-400"
                  />
                </div>
                <p className="text-xs text-beige-400 mt-2">
                  رقم التتبع هيتبعت للعميل في الإيميل
                </p>
              </div>
            )}

            {modal.status === 'cancelled' && (
              <div>
                <label className="block text-xs tracking-widest uppercase text-dark-600 mb-2">
                  سبب الإلغاء (اختياري)
                </label>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="مثال: المنتج نفد من المخزون"
                  className="w-full border border-cream-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-gold-400 resize-none"
                />
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() =>
                  submitStatusUpdate(
                    modal.orderId, modal.status,
                    modal.status === 'shipped'   ? trackingNumber  : undefined,
                    modal.status === 'cancelled' ? cancelReason    : undefined,
                  )
                }
                disabled={updating === modal.orderId}
                className="btn-luxury flex-1 disabled:opacity-60"
              >
                {updating === modal.orderId ? 'جاري التحديث...' : 'تأكيد وإرسال الإيميل ✉️'}
              </button>
              <button onClick={() => setModal(null)} className="btn-outline flex-1">
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
