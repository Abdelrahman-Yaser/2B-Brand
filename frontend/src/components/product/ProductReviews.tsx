 
import { useState, useEffect } from 'react';
import { ThumbsUp, Pencil, Trash2, Loader2 } from 'lucide-react';
import StarRating from '../ui/StarRating';
import RatingBreakdown from '../ui/RatingBreakdown';
import { reviewsApi } from '../../axios/api';
import { useAuthStore } from '../../lib/store';
import toast from 'react-hot-toast';

interface Props {
  productId: string;
}

export default function ProductReviews({ productId }: Props) {
  const { user } = useAuthStore();

  const [data, setData]       = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);

  const [myReview, setMyReview]     = useState<any>(null);
  const [showForm, setShowForm]     = useState(false);
  const [formRating, setFormRating] = useState(5);
  const [formComment, setFormComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // helpful loading state per review
  const [helpfulLoading, setHelpfulLoading] = useState<string | null>(null);

  // ── Load reviews ──────────────────────────────────────────────────────────
  const load = async (p = 1) => {
    setLoading(true);
    try {
      const res = await reviewsApi.getProductReviews(productId, p, 5);
      setData(res.data);
    } catch {}
    setLoading(false);
  };

  // ── Load my existing review ───────────────────────────────────────────────
  const loadMyReview = async () => {
    if (!user) return;
    try {
      const res = await reviewsApi.getMyReview(productId);
      if (res.data) {
        setMyReview(res.data);
        setFormRating(res.data.rating);
        setFormComment(res.data.comment || '');
      }
    } catch {}
  };

  useEffect(() => { load(page); }, [page]);
  useEffect(() => { loadMyReview(); }, [user, productId]);

  // ── Submit review ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!formRating) { toast.error('اختار تقييمك'); return; }
    setSubmitting(true);
    try {
      if (myReview) {
        await reviewsApi.update(myReview.id, { rating: formRating, comment: formComment });
        toast.success('تم تعديل تقييمك ✦');
      } else {
        await reviewsApi.create(productId, { rating: formRating, comment: formComment });
        toast.success('تم إضافة تقييمك ✦');
      }
      setShowForm(false);
      load(1);
      loadMyReview();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!myReview || !confirm('هتحذف تقييمك؟')) return;
    await reviewsApi.delete(myReview.id);
    setMyReview(null);
    setFormRating(5);
    setFormComment('');
    toast.success('تم حذف التقييم');
    load(1);
  };

  const handleHelpful = async (reviewId: string) => {
    setHelpfulLoading(reviewId);
    await reviewsApi.markHelpful(reviewId);
    load(page);
    setHelpfulLoading(null);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <section className="mt-16 pt-10 border-t border-cream-200">
      {/* Section header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2">Reviews</p>
          <h2 className="font-display text-2xl text-dark-800">آراء العملاء</h2>
        </div>

        {user && !myReview && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-luxury text-xs flex items-center gap-2"
          >
            <Pencil size={14} />
            اكتب تقييم
          </button>
        )}
        {user && myReview && (
          <div className="flex gap-2">
            <button onClick={() => setShowForm(!showForm)} className="bg-black text-white text-xs flex items-center gap-2">
              <Pencil size={13} /> تعديل
            </button>
            <button onClick={handleDelete} className="text-red-400 hover:text-red-600 border border-red-200 px-3 py-1.5 text-xs transition-colors">
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </div>

      {/* Rating breakdown */}
      {data && data.total > 0 && (
        <div className="bg-white border border-cream-200 p-6 mb-8">
          <RatingBreakdown
            breakdown={data.ratingBreakdown}
            total={data.total}
            average={data.averageRating}
          />
        </div>
      )}

      {/* Write / edit review form */}
      {showForm && user && (
        <div className="bg-white border border-cream-200 p-6 mb-8 animate-fade-up">
          <h3 className="text-sm tracking-widest uppercase text-dark-700 font-medium mb-5">
            {myReview ? 'تعديل تقييمك' : 'إضافة تقييم جديد'}
          </h3>

          <div className="mb-5">
            <p className="text-xs text-dark-600 uppercase tracking-widest mb-3">تقييمك</p>
            <StarRating value={formRating} onChange={setFormRating} size="lg" />
          </div>

          <div className="mb-5">
            <label className="block text-xs text-dark-600 uppercase tracking-widest mb-2">
              رأيك (اختياري)
            </label>
            <textarea
              rows={4}
              value={formComment}
              onChange={(e) => setFormComment(e.target.value)}
              placeholder="شاركنا رأيك في المنتج... الجودة، المقاس، الراحة..."
              maxLength={500}
              className="w-full border border-cream-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-gold-400 resize-none"
            />
            <p className="text-xs text-beige-400 mt-1 text-left">{formComment.length}/500</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-luxury flex-1 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : null}
              {submitting ? 'جاري الإرسال...' : myReview ? 'حفظ التعديل' : 'نشر التقييم ✦'}
            </button>
            <button onClick={() => setShowForm(false)} className="bg-black text-white flex-1">
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Not logged in prompt */}
      {!user && (
        <div className="bg-white border border-cream-200 p-5 mb-8 text-center">
          <p className="text-sm text-beige-600">
            <a href="/auth/login" className="text-gold-500 hover:underline font-medium">سجل دخول</a>
            {' '}عشان تكتب تقييم
          </p>
        </div>
      )}

      {/* Reviews list */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-black text-white animate-pulse" />
          ))}
        </div>
      ) : !data || data.total === 0 ? (
        <div className="text-center py-12 text-beige-400">
          <p className="text-lg">مفيش تقييمات لسه</p>
          <p className="text-sm mt-1">كن أول من يقيّم المنتج ده</p>
        </div>
      ) : (
        <div className="space-y-5">
          {data.reviews.map((review: any) => (
            <div
              key={review.id}
              className={`border-b border-cream-200 pb-5 last:border-0 ${
                myReview?.id === review.id ? 'bg-amber-50/30 px-4 py-3 border border-cream-200' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* User + date */}
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <div className="w-8 h-8 bg-dark-800 flex items-center justify-center flex-shrink-0">
                      <span className="text-gold-400 text-xs font-bold">
                        {review.user?.name?.[0]?.toUpperCase() || '?'}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-dark-800">
                        {review.user?.name || 'عميل'}
                        {myReview?.id === review.id && (
                          <span className="text-gold-500 text-xs mr-2">· تقييمك</span>
                        )}
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <StarRating value={review.rating} size="sm" />
                        <span className="text-xs text-beige-400">{formatDate(review.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Comment */}
                  {review.comment && (
                    <p className="text-sm text-dark-700 leading-relaxed mt-2 pr-11">
                      {review.comment}
                    </p>
                  )}

                  {/* Helpful */}
                  <button
                    onClick={() => handleHelpful(review.id)}
                    disabled={helpfulLoading === review.id}
                    className="flex items-center gap-1.5 mt-3 pr-11 text-xs text-beige-500 hover:text-gold-500 transition-colors disabled:opacity-50"
                  >
                    {helpfulLoading === review.id
                      ? <Loader2 size={12} className="animate-spin" />
                      : <ThumbsUp size={12} />
                    }
                    مفيد
                    {review.helpfulCount > 0 && (
                      <span className="bg-black text-white px-1.5 py-0.5 rounded-sm">
                        {review.helpfulCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              {[...Array(data.totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setPage(i + 1); load(i + 1); }}
                  className={`w-8 h-8 text-sm border transition-colors ${
                    page === i + 1
                      ? 'bg-dark-800 border-dark-800 text-cream-100'
                      : 'border-cream-300 text-dark-700 hover:border-gold-400'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
