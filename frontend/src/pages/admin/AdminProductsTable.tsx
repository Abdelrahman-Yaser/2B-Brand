import { Edit2, Trash2 } from 'lucide-react';

interface Props {
  products: any[];
  loading: boolean;
  onEdit: (product: any) => void;
  onDelete: (id: string) => void;
}

export default function AdminProductsTable({ products, loading, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-cream-200 text-xs tracking-widest text-beige-500 uppercase">
            <th className="text-right py-3 pr-4">المنتج</th>
            <th className="text-right py-3">النوع</th>
            <th className="text-right py-3">الجنس</th>
            <th className="text-right py-3">السعر</th>
            <th className="text-right py-3">المخزون</th>
            <th className="text-right py-3">مميز</th>
            <th className="py-3"></th>
          </tr>
        </thead>
        <tbody>
          {loading ? [...Array(5)].map((_, i) => (
            <tr key={i} className="border-b border-cream-100">
              <td colSpan={7} className="py-4"><div className="h-4 bg-cream-200 animate-pulse rounded" /></td>
            </tr>
          )) : products.map((p) => (
            <tr key={p.id} className="border-b border-cream-100 hover:bg-white transition-colors">
              <td className="py-4 pr-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-cream-200 flex-shrink-0 overflow-hidden">
                    {p.images?.[0] && <img src={p.images[0]} className="w-full h-full object-cover" alt={p.nameAr} />}
                  </div>
                  <div>
                    <p className="font-medium text-dark-800 truncate max-w-[160px]">{p.nameAr}</p>
                    <p className="text-xs text-beige-400 truncate max-w-[160px]">{p.nameEn}</p>
                  </div>
                </div>
              </td>
              <td className="py-4 text-beige-600">{p.type === 'sneakers' ? 'كوتشي' : p.type === 'tshirt' ? 'تيشرت' : 'بنطلون'}</td>
              <td className="py-4 text-beige-600">{p.gender === 'men' ? 'رجالي' : p.gender === 'women' ? 'حريمي' : 'للجنسين'}</td>
              <td className="py-4">
                <span className="font-medium">{Number(p.salePrice || p.price).toLocaleString()}</span>
                {p.salePrice && <span className="text-xs text-beige-400 line-through mr-1">{Number(p.price).toLocaleString()}</span>}
                <span className="text-beige-400 text-xs"> ج.م</span>
              </td>
              <td className={`py-4 font-medium ${p.stock < 10 ? 'text-red-500' : 'text-green-600'}`}>{p.stock}</td>
              <td className="py-4">{p.isFeatured ? <span className="text-gold-500">✦</span> : <span className="text-cream-300">—</span>}</td>
              <td className="py-4">
                <div className="flex gap-2">
                  <button onClick={() => onEdit(p)} className="text-beige-400 hover:text-gold-500 transition-colors"><Edit2 size={15} /></button>
                  <button onClick={() => onDelete(p.id)} className="text-beige-400 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}