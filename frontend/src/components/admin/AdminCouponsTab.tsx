'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Tag, Copy, X } from 'lucide-react';
import { couponsApi } from '../../lib/api';
import toast from 'react-hot-toast';

const TYPE_LABELS: Record<string, string> = {
  percentage: 'نسبة مئوية %',
  fixed:      'مبلغ ثابت ج.م',
  free_ship:  'توصيل مجاني',
};

const emptyForm = {
  code: '', descriptionAr: '', discountType: 'percentage',
  discountValue: '', minOrderAmount: '', maxDiscountAmount: '',
  usageLimit: '0', perUserLimit: '1',
  startsAt: '', expiresAt: '', isActive: true,
};

export default function AdminCouponsTab() {
  const [coupons, setCoupons]   = useState<any[]>([]);
  const [stats, setStats]       = useState<any>(null);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState<string | null>(null);
  const [form, setForm]         = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([couponsApi.getAll(), couponsApi.getStats()]);
      setCoupons(cRes.data || []);
      setStats(sRes.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditId(null); setForm(emptyForm); setShowForm(true); };
  const openEdit = (c: any) => {
    setEditId(c.id);
    setForm({
      code: c.code, descriptionAr: c.descriptionAr || '',
      discountType: c.discountType, discountValue: c.discountValue,
      minOrderAmount: c.minOrderAmount || '', maxDiscountAmount: c.maxDiscountAmount || '',
      usageLimit: c.usageLimit, perUserLimit: c.perUserLimit,
      startsAt: c.startsAt ? c.startsAt.split('T')[0] : '',
      expiresAt: c.expiresAt ? c.expiresAt.split('T')[0] : '',
      isActive: c.isActive,
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.code) { toast.error('لازم تكتب الكود'); return; }
    if (form.discountType !== 'free_ship' && !form.discountValue) {
      toast.error('لازم تكتب قيمة الخصم'); return;
    }
    try {
      const data: any = {
        ...form,
        discountValue:    form.discountType !== 'free_ship' ? Number(form.discountValue) : 0,
        minOrderAmount:   Number(form.minOrderAmount) || 0,
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
        usageLimit:       Number(form.usageLimit) || 0,
        perUserLimit:     Number(form.perUserLimit) || 1,
        startsAt:         form.startsAt || null,
        expiresAt:        form.expiresAt || null,
      };
      if (editId) {
        await couponsApi.update(editId, data);
        toast.success('تم التعديل ✦');
      } else {
        await couponsApi.create(data);
        toast.success('تم إنشاء الكوبون ✦');
      }
      setShowForm(false);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    }
  };

  const handleToggle = async (id: string) => {
    await couponsApi.toggle(id);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هتحذف الكوبون ده؟')) return;
    await couponsApi.remove(id);
    toast.success('تم الحذف');
    load();
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`تم نسخ ${code}`);
  };

  const isExpired = (expiresAt: string) => expiresAt && new Date(expiresAt) < new Date();

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
      <label className="block text-xs tracking-widest uppercase text-dark-600 mb-1.5">{label}</label>
      {children}
    </div>
  );

  const Input = (props: any) => (
    <input {...props} className={`w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400 ${props.className || ''}`} />
  );

  return (
    <div>
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'كل الكوبونات', value: stats.totalCoupons },
            { label: 'كوبونات نشطة', value: stats.activeCoupons },
            { label: 'مرات الاستخدام', value: stats.totalUsages },
            { label: 'إجمالي الخصومات', value: `${Number(stats.totalSaved).toLocaleString()} ج.م` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-cream-100 border border-cream-200 p-4">
              <p className="font-display text-2xl text-dark-800">{value}</p>
              <p className="text-xs text-beige-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-beige-500">{coupons.length} كوبون</p>
        <button onClick={openNew} className="btn-luxury text-xs flex items-center gap-2">
          <Plus size={14} /> كوبون جديد
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_,i) => <div key={i} className="h-14 bg-cream-200 animate-pulse" />)}</div>
      ) : coupons.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-cream-300 text-beige-400">
          <Tag size={32} className="mx-auto mb-3 text-cream-300" />
          <p>مفيش كوبونات لسه — ابدأ بإضافة أول كوبون</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cream-200 text-xs tracking-widest text-beige-500 uppercase">
                <th className="text-right py-3 pr-2">الكود</th>
                <th className="text-right py-3">الخصم</th>
                <th className="text-right py-3">الحد الأدنى</th>
                <th className="text-right py-3">الاستخدام</th>
                <th className="text-right py-3">الانتهاء</th>
                <th className="text-right py-3">الحالة</th>
                <th className="py-3"></th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id} className="border-b border-cream-100 hover:bg-cream-100 transition-colors">
                  <td className="py-3 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-dark-800 tracking-widest">{c.code}</span>
                      <button onClick={() => copyCode(c.code)} className="text-beige-300 hover:text-gold-500 transition-colors">
                        <Copy size={12} />
                      </button>
                    </div>
                    {c.descriptionAr && <p className="text-xs text-beige-400 mt-0.5">{c.descriptionAr}</p>}
                  </td>
                  <td className="py-3">
                    <span className="text-dark-700 font-medium">
                      {c.discountType === 'free_ship' ? '🚚 مجاني'
                        : c.discountType === 'percentage' ? `${c.discountValue}%`
                        : `${Number(c.discountValue).toLocaleString()} ج.م`}
                    </span>
                  </td>
                  <td className="py-3 text-beige-600">
                    {Number(c.minOrderAmount) > 0 ? `${Number(c.minOrderAmount).toLocaleString()} ج.م` : '—'}
                  </td>
                  <td className="py-3">
                    <span className={c.usageLimit > 0 && c.usedCount >= c.usageLimit ? 'text-red-500' : 'text-dark-700'}>
                      {c.usedCount}
                      {c.usageLimit > 0 ? ` / ${c.usageLimit}` : ' / ∞'}
                    </span>
                  </td>
                  <td className="py-3">
                    {c.expiresAt ? (
                      <span className={`text-xs ${isExpired(c.expiresAt) ? 'text-red-500' : 'text-beige-500'}`}>
                        {isExpired(c.expiresAt) ? '✕ منتهي' : new Date(c.expiresAt).toLocaleDateString('ar-EG')}
                      </span>
                    ) : <span className="text-beige-300 text-xs">بلا حد</span>}
                  </td>
                  <td className="py-3">
                    <button onClick={() => handleToggle(c.id)} className="transition-colors">
                      {c.isActive
                        ? <ToggleRight size={22} className="text-green-500" />
                        : <ToggleLeft  size={22} className="text-beige-300" />}
                    </button>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(c)} className="text-beige-400 hover:text-gold-500 transition-colors"><Edit2 size={15} /></button>
                      <button onClick={() => handleDelete(c.id)} className="text-beige-400 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Form Modal ── */}
      {showForm && (
        <div className="fixed inset-0 bg-dark-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-cream-50 w-full max-w-xl max-h-[92vh] overflow-y-auto">
            <div className="sticky top-0 bg-cream-50 border-b border-cream-200 px-8 py-5 flex items-center justify-between z-10">
              <h2 className="font-display text-xl text-dark-800">
                {editId ? 'تعديل كوبون' : 'كوبون جديد'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-beige-400 hover:text-dark-700">
                <X size={20} />
              </button>
            </div>

            <div className="px-8 py-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="كود الخصم *">
                  <Input value={form.code} onChange={(e: any) => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                    placeholder="LUXE20" className="font-mono tracking-widest" />
                </Field>
                <Field label="الوصف (اختياري)">
                  <Input value={form.descriptionAr} onChange={(e: any) => setForm(f => ({ ...f, descriptionAr: e.target.value }))}
                    placeholder="خصم الصيف" />
                </Field>
              </div>

              <Field label="نوع الخصم *">
                <select value={form.discountType} onChange={(e) => setForm(f => ({ ...f, discountType: e.target.value }))}
                  className="w-full border border-cream-300 bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-gold-400">
                  <option value="percentage">نسبة مئوية % (مثلاً 20%)</option>
                  <option value="fixed">مبلغ ثابت ج.م (مثلاً 50 ج.م)</option>
                  <option value="free_ship">توصيل مجاني</option>
                </select>
              </Field>

              {form.discountType !== 'free_ship' && (
                <div className="grid grid-cols-2 gap-4">
                  <Field label={form.discountType === 'percentage' ? 'النسبة (%)' : 'المبلغ (ج.م)'}>
                    <Input type="number" value={form.discountValue}
                      onChange={(e: any) => setForm(f => ({ ...f, discountValue: e.target.value }))}
                      placeholder={form.discountType === 'percentage' ? '20' : '50'} />
                  </Field>
                  {form.discountType === 'percentage' && (
                    <Field label="حد أقصى للخصم (ج.م)">
                      <Input type="number" value={form.maxDiscountAmount}
                        onChange={(e: any) => setForm(f => ({ ...f, maxDiscountAmount: e.target.value }))}
                        placeholder="100 (اختياري)" />
                    </Field>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Field label="الحد الأدنى للطلب (ج.م)">
                  <Input type="number" value={form.minOrderAmount}
                    onChange={(e: any) => setForm(f => ({ ...f, minOrderAmount: e.target.value }))}
                    placeholder="0 = بلا حد" />
                </Field>
                <Field label="حد الاستخدام الكلي">
                  <Input type="number" value={form.usageLimit}
                    onChange={(e: any) => setForm(f => ({ ...f, usageLimit: e.target.value }))}
                    placeholder="0 = بلا حد" />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="مرات الاستخدام لكل عميل">
                  <Input type="number" value={form.perUserLimit}
                    onChange={(e: any) => setForm(f => ({ ...f, perUserLimit: e.target.value }))} />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="تاريخ البدء">
                  <Input type="date" value={form.startsAt} onChange={(e: any) => setForm(f => ({ ...f, startsAt: e.target.value }))} />
                </Field>
                <Field label="تاريخ الانتهاء">
                  <Input type="date" value={form.expiresAt} onChange={(e: any) => setForm(f => ({ ...f, expiresAt: e.target.value }))} />
                </Field>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isActive}
                  onChange={(e) => setForm(f => ({ ...f, isActive: e.target.checked }))}
                  className="accent-gold-500 w-4 h-4" />
                <span className="text-sm text-dark-700">الكوبون نشط</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="btn-luxury flex-1">
                  {editId ? 'حفظ التعديلات' : 'إنشاء الكوبون ✦'}
                </button>
                <button onClick={() => setShowForm(false)} className="btn-outline flex-1">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
