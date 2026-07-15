 
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  TrendingUp, ShoppingBag, Users, Package,
  Clock, ArrowUpRight, ArrowDownRight, Heart,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useAuthStore } from '../../lib/store';
import AdminGuard from '../../components/admin/AdminGuard';
import { analyticsApi } from '../../assest/api';

// ── Luxury color palette for charts ──────────────────────────────────────────
const GOLD    = '#D4A017';
const CREAM   = '#EDD9B5';
const DARK    = '#2C2420';
const BEIGE   = '#9A7B5A';
const COLORS  = ['#D4A017', '#2C2420', '#9A7B5A', '#EDD9B5', '#C4A65A'];

const STATUS_COLORS: Record<string, string> = {
  pending: '#D4B87A', confirmed: '#60A5FA',
  shipped: '#FBBF24', delivered: '#34D399', cancelled: '#F87171',
};

// ── Small components ──────────────────────────────────────────────────────────
const KpiCard = ({
  icon: Icon, label, value, sub, growth, color = 'text-gold-500',
}: {
  icon: any; label: string; value: string | number;
  sub?: string; growth?: number; color?: string;
}) => (
  <div className="bg-cream-100 border border-cream-200 p-5">
    <div className="flex items-start justify-between mb-3">
      <Icon size={20} className={color} />
      {growth !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-medium ${growth >= 0 ? 'text-green-600' : 'text-red-500'}`}>
          {growth >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {Math.abs(growth)}%
        </div>
      )}
    </div>
    <p className="font-display text-2xl text-dark-800 leading-tight">{value}</p>
    <p className="text-xs text-beige-500 mt-1">{label}</p>
    {sub && <p className="text-xs text-beige-400 mt-0.5">{sub}</p>}
  </div>
);

const SectionTitle = ({ en, ar }: { en: string; ar: string }) => (
  <div className="mb-5">
    <p className="text-gold-500 text-[10px] tracking-[0.4em] uppercase mb-1">{en}</p>
    <h2 className="font-display text-xl text-dark-800">{ar}</h2>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-800 text-cream-100 px-3 py-2 text-xs">
      <p className="text-gold-400 mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' && p.name?.includes('revenue')
            ? `${p.value.toLocaleString()} ج.م`
            : p.value}
        </p>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
export default function AnalyticsDashboard() {
  const { user }       = useAuthStore();
  const router         = useRouter();
  const [data, setData]     = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [chartDays, setChartDays] = useState(30);

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    if (user.role !== 'admin') { router.push('/'); return; }
    load();
  }, [user]);

  useEffect(() => {
    if (!data) return;
    analyticsApi.getRevenueChart(chartDays)
      .then(r => setData((d: any) => ({ ...d, revenueChart: r.data })))
      .catch(() => {});
  }, [chartDays]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await analyticsApi.getDashboard();
      setData(res.data);
    } catch {}
    setLoading(false);
  };

  if (!user) return null;

  const ov = data?.overview;

  return (
    <AdminGuard>
    <main className="min-h-screen bg-cream-50 pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-6">

        {/* Header */}
        <div className="mb-10">
          <p className="text-gold-500 text-xs tracking-[0.4em] uppercase mb-2">Analytics</p>
          <h1 className="font-display text-3xl text-dark-800">لوحة الإحصائيات</h1>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <div key={i} className="h-28 bg-cream-200 animate-pulse" />)}
          </div>
        ) : (
          <>
            {/* ── KPI Cards ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              <KpiCard
                icon={TrendingUp} color="text-gold-500"
                label="إجمالي الإيرادات"
                value={`${ov?.totalRevenue?.toLocaleString()} ج.م`}
                sub={`هذا الشهر: ${ov?.monthRevenue?.toLocaleString()} ج.م`}
                growth={ov?.revenueGrowth}
              />
              <KpiCard
                icon={ShoppingBag} color="text-blue-400"
                label="إجمالي الطلبات"
                value={ov?.totalOrders?.toLocaleString()}
                sub={`هذا الشهر: ${ov?.monthOrders}`}
              />
              <KpiCard
                icon={Users} color="text-green-500"
                label="إجمالي العملاء"
                value={ov?.totalUsers?.toLocaleString()}
                sub={`جدد هذا الشهر: ${ov?.monthUsers}`}
              />
              <KpiCard
                icon={Package} color="text-beige-600"
                label="متوسط قيمة الطلب"
                value={`${ov?.avgOrderValue?.toLocaleString()} ج.م`}
                sub={`طلبات معلقة: ${ov?.pendingOrders}`}
              />
            </div>

            {/* ── Revenue chart ── */}
            <div className="bg-cream-100 border border-cream-200 p-6 mb-6">
              <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
                <SectionTitle en="Revenue" ar="الإيرادات والطلبات" />
                <div className="flex gap-2">
                  {[7, 30, 90].map(d => (
                    <button key={d} onClick={() => setChartDays(d)}
                      className={`px-3 py-1 text-xs border transition-colors ${
                        chartDays === d
                          ? 'bg-dark-800 border-dark-800 text-cream-100'
                          : 'border-cream-300 text-beige-500 hover:border-gold-400'
                      }`}>
                      {d} يوم
                    </button>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={data?.revenueChart || []}
                  margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={GOLD} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDD9B5" />
                  <XAxis dataKey="dateAr" tick={{ fontSize: 11, fill: BEIGE }}
                    interval={Math.floor((data?.revenueChart?.length || 1) / 6)} />
                  <YAxis tick={{ fontSize: 11, fill: BEIGE }}
                    tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" name="revenue"
                    stroke={GOLD} strokeWidth={2} fill="url(#revenueGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* ── Row: Category + Gender ── */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">

              {/* By Category */}
              <div className="bg-cream-100 border border-cream-200 p-6">
                <SectionTitle en="By Category" ar="المبيعات حسب النوع" />
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data?.byCategory || []}
                    margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EDD9B5" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: BEIGE }} />
                    <YAxis tick={{ fontSize: 11, fill: BEIGE }}
                      tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="revenue" name="revenue" fill={GOLD} radius={[2,2,0,0]}>
                      {(data?.byCategory || []).map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Orders by status — Pie */}
              <div className="bg-cream-100 border border-cream-200 p-6">
                <SectionTitle en="Order Status" ar="حالات الطلبات" />
                {(data?.byStatus || []).length === 0 ? (
                  <div className="h-48 flex items-center justify-center text-beige-400 text-sm">
                    مفيش طلبات لسه
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <ResponsiveContainer width="55%" height={180}>
                      <PieChart>
                        <Pie data={data?.byStatus || []} dataKey="count"
                          cx="50%" cy="50%" innerRadius={45} outerRadius={75}
                          paddingAngle={3}>
                          {(data?.byStatus || []).map((entry: any, i: number) => (
                            <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v: any) => [`${v} طلب`]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex-1 space-y-2">
                      {(data?.byStatus || []).map((s: any) => (
                        <div key={s.status} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                              style={{ background: s.color }} />
                            <span className="text-dark-700">{s.label}</span>
                          </div>
                          <span className="font-medium text-dark-800">{s.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── Top Products ── */}
            <div className="bg-cream-100 border border-cream-200 p-6 mb-6">
              <SectionTitle en="Top Products" ar="أكثر المنتجات مبيعاً" />
              {(data?.topProducts || []).length === 0 ? (
                <p className="text-beige-400 text-sm text-center py-8">مفيش مبيعات لسه</p>
              ) : (
                <div className="space-y-3">
                  {(data?.topProducts || []).map((p: any, i: number) => {
                    const maxUnits = data.topProducts[0].unitsSold;
                    const pct = maxUnits > 0 ? (p.unitsSold / maxUnits) * 100 : 0;
                    return (
                      <div key={p.productId} className="flex items-center gap-4">
                        <span className="text-lg font-display text-beige-300 w-6 flex-shrink-0">
                          {i + 1}
                        </span>
                        <div className="w-10 h-10 bg-cream-200 flex-shrink-0 overflow-hidden">
                          {p.image && <img src={p.image} className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-dark-800 truncate">{p.nameAr}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <div className="flex-1 h-1.5 bg-cream-200">
                              <div className="h-full bg-gold-400 transition-all duration-700"
                                style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-beige-500 flex-shrink-0">
                              {p.unitsSold} قطعة
                            </span>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-dark-800 flex-shrink-0">
                          {p.revenue.toLocaleString()} ج.م
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── Row: Recent Orders + Most Wishlisted ── */}
            <div className="grid md:grid-cols-2 gap-6">

              {/* Recent Orders */}
              <div className="bg-cream-100 border border-cream-200 p-6">
                <SectionTitle en="Recent Orders" ar="آخر الطلبات" />
                <div className="space-y-2">
                  {(data?.recentOrders || []).map((o: any) => (
                    <div key={o.id} className="flex items-center justify-between py-2 border-b border-cream-200 last:border-0">
                      <div>
                        <p className="text-xs font-medium text-dark-800">{o.orderNumber}</p>
                        <p className="text-[10px] text-beige-400 mt-0.5">
                          {o.user?.name || 'عميل'} · {new Date(o.createdAt).toLocaleDateString('ar-EG')}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-bold text-dark-800">
                          {Number(o.total).toLocaleString()} ج.م
                        </p>
                        <span className={`text-[10px] px-2 py-0.5 ${
                          o.status === 'delivered' ? 'bg-green-50 text-green-600' :
                          o.status === 'shipped'   ? 'bg-amber-50 text-amber-600' :
                          o.status === 'cancelled' ? 'bg-red-50 text-red-500' :
                          'bg-cream-200 text-beige-600'
                        }`}>
                          {o.status === 'delivered' ? 'توصيل' :
                           o.status === 'shipped'   ? 'شحن' :
                           o.status === 'confirmed' ? 'مؤكد' :
                           o.status === 'cancelled' ? 'ملغي' : 'انتظار'}
                        </span>
                      </div>
                    </div>
                  ))}
                  {!(data?.recentOrders?.length) && (
                    <p className="text-beige-400 text-sm text-center py-6">مفيش طلبات لسه</p>
                  )}
                </div>
              </div>

              {/* Most Wishlisted */}
              <div className="bg-cream-100 border border-cream-200 p-6">
                <SectionTitle en="Most Loved" ar="الأكثر في المفضلة ♥" />
                <div className="space-y-3">
                  {(data?.wishlisted || []).map((w: any, i: number) => (
                    <div key={w.productId} className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-cream-200 flex-shrink-0 overflow-hidden">
                        {w.product?.images?.[0] && (
                          <img src={w.product.images[0]} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-dark-800 truncate">{w.product?.nameAr}</p>
                        <p className="text-xs text-beige-400">{w.product?.nameEn}</p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Heart size={12} className="fill-red-400 text-red-400" />
                        <span className="text-sm font-medium text-dark-800">{w.count}</span>
                      </div>
                    </div>
                  ))}
                  {!(data?.wishlisted?.length) && (
                    <p className="text-beige-400 text-sm text-center py-6">مفيش بيانات لسه</p>
                  )}
                </div>
              </div>

            </div>
          </>
        )}
      </div>
    </main>
       </AdminGuard>
  );
}

