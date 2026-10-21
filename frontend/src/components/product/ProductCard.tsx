import Link from 'next/link';

export default function ProductCard(props: any) {
  // استقبال بيانات المنتج (لأننا بنبعتها من صفحة المنتجات بالشكل ده {...p})
  const { id, nameAr, nameEn, price, salePrice, images } = props;

  // تأمين عرض الصورة: لو مفيش صورة يعرض لون رمادي أو مساحة فاضية بدل ما يضرب إيرور
  const imageUrl = images && images.length > 0 ? images[0] : null;

  // حساب السعر (لو فيه تخفيض يعرض سعر التخفيض)
  const finalPrice = salePrice ? salePrice : price;
  const hasDiscount = salePrice && salePrice < price;

  return (
    <Link href={`/products/${id}`} className="group block cursor-pointer">
      {/* قسم الصورة */}
      <div className="relative aspect-[3/4] bg-cream-100 rounded-xl overflow-hidden mb-3 border border-cream-200">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={nameAr} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-beige-400 text-xs">
            بدون صورة
          </div>
        )}

        {/* بادج التخفيض */}
        {hasDiscount && (
          <span className="absolute top-3 right-3 bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            خصم
          </span>
        )}
      </div>

      {/* قسم التفاصيل */}
      <div className="px-1">
        <h3 className="font-bold text-dark-800 text-sm truncate">{nameAr}</h3>
        {nameEn && <p className="text-xs text-beige-500 truncate mt-0.5">{nameEn}</p>}
        
        <div className="flex items-center gap-2 mt-2">
          <span className="font-bold text-lg text-red-600">{Number(finalPrice).toLocaleString()} ج.م</span>
          {hasDiscount && (
            <span className="text-md  line-through">
              {Number(price).toLocaleString()} ج.م
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}