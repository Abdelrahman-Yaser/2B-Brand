'use client';
import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Trash2, Star } from 'lucide-react';
import api from '../../lib/api';
import StarRating from '../ui/StarRating';
import toast from 'react-hot-toast';

export default function AdminReviewsTab() {
  const [reviews, setReviews]   = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState<'all' | 'approved' | 'pending'>('all');

  const load = async () => {
    setLoading(true);
    try {
      const params = filter === 'all' ? {} : { approved: filter === 'approved' };
      const res = await api.get('/reviews', { params });
      setReviews(res.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const handleApprove = async (id: string, approve: boolean) => {
    await api.patch(`/reviews/${id}/approve`, { isApproved: approve });
    toast.success(approve ? 'تم الموافقة ✓' : 'تم الرفض');
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هتحذف التقييم ده؟')) return;
    await api.delete(`/reviews/${id}/admin`);
    toast.success('تم الحذف');
    load();
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 border-b border-cream-200">
        {(['all', 'approved', 'pending'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-5 py-2.5 text-xs tracking-widest uppercase transition-colors ${
              filter === f
                ? 'border-b-2 border-gold-500 text-gold-600 font-medium'
                : 'text-beige-400 hover:text-dark-700'
            }`}
          >
            {f === 'all' ? 'الكل' : f === 'approved' ? 'معتمدة' : 'قيد المراجعة'}
          </button>
        ))}
        <span className="mr-auto text-xs text-beige-400 self-center pl-4">
          {reviews.length} تقييم
        </span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-cream-200 animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-16 text-beige-400">
          <Star size={32} className="mx-auto mb-3 text-cream-300" />
          <p>مفيش تقييمات</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className={`border p-5 transition-colors ${
                r.isApproved
                  ? 'bg-cream-100 border-cream-200'
                  : 'bg-amber-50/40 border-amber-200'
              }`}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  {/* Product name */}
                  <p className="text-xs text-beige-400 mb-1 truncate">
                    {r.product?.nameAr || 'منتج محذوف'}
                  </p>

                  {/* User + rating */}
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-medium text-sm text-dark-800">
                      {r.user?.name || 'مستخدم'}
                    </span>
                    <StarRating value={r.rating} size="sm" />
                    <span className="text-xs text-beige-400">{formatDate(r.createdAt)}</span>
                    {!r.isApproved && (
                      <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 tracking-wider">
                        قيد المراجعة
                      </span>
                    )}
                  </div>

                  {/* Comment */}
                  {r.comment && (
                    <p className="text-sm text-dark-700 leading-relaxed">{r.comment}</p>
                  )}

                  {/* Helpful count */}
                  {r.helpfulCount > 0 && (
                    <p className="text-xs text-beige-400 mt-1">👍 {r.helpfulCount} شخص وجده مفيداً</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-shrink-0">
                  {!r.isApproved && (
                    <button
                      onClick={() => handleApprove(r.id, true)}
                      title="موافقة"
                      className="text-green-500 hover:text-green-700 transition-colors"
                    >
                      <CheckCircle size={18} />
                    </button>
                  )}
                  {r.isApproved && (
                    <button
                      onClick={() => handleApprove(r.id, false)}
                      title="إخفاء"
                      className="text-amber-400 hover:text-amber-600 transition-colors"
                    >
                      <XCircle size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(r.id)}
                    title="حذف"
                    className="text-beige-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
