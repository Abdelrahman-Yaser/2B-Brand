 
import { X, ShoppingBag, Trash2, Plus, Minus } from 'lucide-react';
import Link from 'next/link';
import { useCartStore } from '../../lib/store';

export default function CartSidebar() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, totalPrice } = useCartStore();

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-dark-900/50 z-50" onClick={closeCart} />

      {/* Sidebar */}
      <div className="fixed top-0 left-0 h-full w-full max-w-sm bg-cream-50 z-50 shadow-2xl flex flex-col animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-cream-200">
          <div>
            <h2 className="font-display text-xl text-dark-800">السلة</h2>
            <p className="text-xs text-beige-600 tracking-widest mt-0.5">{items.length} منتج</p>
          </div>
          <button onClick={closeCart} className="text-dark-600 hover:text-dark-800 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingBag size={48} className="text-cream-300 mb-4" />
              <p className="text-beige-600 font-medium">السلة فاضية</p>
              <p className="text-sm text-beige-500 mt-1">ابدأ التسوق دلوقتي</p>
              <button onClick={closeCart} className="btn-luxury mt-6 text-xs">
                تسوق الآن
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-3 bg-white rounded p-3">
                <div className="w-16 h-16 bg-black text-white rounded flex-shrink-0 overflow-hidden">
                  {item.productImage && (
                    <img src={item.productImage} alt={item.productNameAr}
                      className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark-800 truncate">{item.productNameAr}</p>
                  <p className="text-xs text-beige-600 mt-0.5">{item.size} • {item.color}</p>
                  <p className="text-sm text-gold-500 font-bold mt-1">
                    {(item.price * item.quantity).toLocaleString()} ج.م
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-6 h-6 border border-cream-300 flex items-center justify-center text-xs hover:bg-cream-200 transition-colors">
                      <Minus size={10} />
                    </button>
                    <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-6 h-6 border border-cream-300 flex items-center justify-center text-xs hover:bg-cream-200 transition-colors">
                      <Plus size={10} />
                    </button>
                    <button onClick={() => removeItem(item.id)}
                      className="mr-auto text-red-400 hover:text-red-600 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-cream-200 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-beige-600 text-sm">الإجمالي</span>
              <span className="font-display text-xl text-dark-800">{totalPrice().toLocaleString()} ج.م</span>
            </div>
            {totalPrice() < 500 && (
              <p className="text-xs text-beige-500 text-center">
                أضف {(500 - totalPrice()).toLocaleString()} ج.م للحصول على توصيل مجاني
              </p>
            )}
            <Link href="/checkout" onClick={closeCart}
              className=" bg-black text-white w-full text-center block py-2 rounded-md hover:bg-gray-800 transition-colors">
              إتمام الشراء
            </Link>
            <button onClick={closeCart}
              className="bg-black text-white w-full text-center text-xs">
              متابعة التسوق
            </button>
          </div>
        )}
      </div>
    </>
  );
}
