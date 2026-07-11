'use client';
import { useState } from 'react';
import { Tag, X, Loader2, CheckCircle } from 'lucide-react';
import { couponsApi } from '../../lib/api';
import toast from 'react-hot-toast';

interface CouponResult {
  code: string;
  discountAmount: number;
  freeShipping: boolean;
  message: string;
}

interface Props {
  cartTotal: number;
  productIds?: string[];
  onApply: (result: CouponResult | null) => void;
  applied: CouponResult | null;
}

export default function CouponInput({ cartTotal, productIds = [], onApply, applied }: Props) {
  const [code, setCode]       = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) { toast.error('اكتب كود الخصم'); return; }
    setLoading(true);
    try {
      const res = await couponsApi.validate(trimmed, cartTotal, productIds);
      const data = res.data;
      if (!data.valid) {
        toast.error(data.message);
        return;
      }
      onApply({
        code:           trimmed,
        discountAmount: data.discountAmount,
        freeShipping:   data.freeShipping,
        message:        data.message,
      });
      toast.success(data.message);
      setCode('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    onApply(null);
    setCode('');
  };

  // ── Applied state ─────────────────────────────────────────────────────────
  if (applied) {
    return (
      <div className="flex items-center justify-between bg-green-50 border border-green-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-700 font-mono tracking-widest">
              {applied.code}
            </p>
            <p className="text-xs text-green-600">{applied.message}</p>
          </div>
        </div>
        <button
          onClick={handleRemove}
          className="text-green-400 hover:text-red-500 transition-colors flex-shrink-0"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  // ── Input state ───────────────────────────────────────────────────────────
  return (
    <div>
      <label className="block text-xs tracking-widest uppercase text-dark-600 mb-2">
        كود الخصم
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-beige-400" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && handleApply()}
            placeholder="مثال: LUXE20"
            maxLength={50}
            className="w-full border border-cream-300 bg-white pr-9 pl-4 py-2.5 text-sm font-mono tracking-widest focus:outline-none focus:border-gold-400 uppercase transition-colors"
          />
        </div>
        <button
          onClick={handleApply}
          disabled={loading || !code.trim()}
          className="btn-luxury px-5 text-xs disabled:opacity-50 flex items-center gap-1.5"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : null}
          {loading ? 'جاري...' : 'تطبيق'}
        </button>
      </div>
    </div>
  );
}
