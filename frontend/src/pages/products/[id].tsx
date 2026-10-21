import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Info,  
  ShoppingBag,
} from 'lucide-react';
import WhatsAppButton from '../../components/button/WhatsApp_button';
import SeoHead from '../../components/seo/SeoHead';
import StarRating from '../../components/ui/StarRating';
import WishlistButton from '../../components/ui/WishlistButton';
import ProductReviews from '../../components/product/ProductReviews';
import {
  buildProductSchema,
  buildBreadcrumbSchema,
  SITE_CONFIG,
} from '../../lib/seo';
import { useCartStore, useAuthStore } from '../../lib/store';
import api from '../../axios/api';
import toast from 'react-hot-toast';

// غيّر الرقم ده لرقم الواتساب بتاعك
const WHATSAPP_NUMBER = '201143497181';

export default function ProductDetailPage() {
  const router = useRouter();

  const { addItem } = useCartStore();
  const { user } = useAuthStore();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [adding, setAdding] = useState(false);

  const touchStartX = useRef<number | null>(null);

  const id =
    typeof router.query.id === 'string'
      ? router.query.id
      : '';

  // ─────────────────────────────────────────────
  // جلب المنتج
  // ─────────────────────────────────────────────

  useEffect(() => {
    if (!router.isReady || !id) return;

    setLoading(true);
    setNotFound(false);

    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data;

        setProduct(p);
        setActiveImage(0);
        setSelectedSize(p.sizes?.[0] || '');
        setSelectedColor(p.colors?.[0] || '');
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [router.isReady, id]);

  // ─────────────────────────────────────────────
  // Loading
  // ─────────────────────────────────────────────

  if (loading) {
    return (
      <main className="min-h-screen bg-white pt-28 pb-16">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-10">
          <div className="aspect-[3/4] bg-white text-white animate-pulse rounded-xl" />

          <div className="space-y-4">
            <div className="h-10 bg-black text-white animate-pulse w-3/4" />
            <div className="h-8 bg-black text-white animate-pulse w-1/3" />
            <div className="h-24 bg-black text-white animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  // ─────────────────────────────────────────────
  // Product not found
  // ─────────────────────────────────────────────

  if (notFound || !product) {
    return (
      <main className="min-h-screen bg-white pt-28 flex items-center justify-center">
        <div className="text-center">
          <p className="text-beige-600 mb-4">
            المنتج مش موجود
          </p>

          <Link
            href="/products"
            className="btn-luxury"
          >
            رجوع للمنتجات
          </Link>
        </div>
      </main>
    );
  }

  // ─────────────────────────────────────────────
  // Values
  // ─────────────────────────────────────────────

  const images: string[] = (product.images || []).filter(Boolean);

  const price = Number(product.price);

  const salePrice = product.salePrice
    ? Number(product.salePrice)
    : null;

  const hasDiscount =
    salePrice !== null && salePrice < price;

  const discountPercent = hasDiscount
    ? Math.round(
        (1 - (salePrice as number) / price) * 100
      )
    : 0;

  const finalPrice = hasDiscount
    ? (salePrice as number)
    : price;

  const outOfStock = product.stock === 0;

  // ─────────────────────────────────────────────
  // Gallery
  // ─────────────────────────────────────────────

  const goPrev = () => {
    setActiveImage((i) =>
      i === 0 ? images.length - 1 : i - 1
    );
  };

  const goNext = () => {
    setActiveImage((i) =>
      i === images.length - 1 ? 0 : i + 1
    );
  };

  // ─────────────────────────────────────────────
  // Mobile swipe
  // ─────────────────────────────────────────────

  const handleTouchEnd = (
    e: React.TouchEvent
  ) => {
    if (
      touchStartX.current === null ||
      images.length < 2
    ) {
      return;
    }

    const diff =
      e.changedTouches[0].clientX -
      touchStartX.current;

    if (Math.abs(diff) > 40) {
      diff > 0 ? goPrev() : goNext();
    }

    touchStartX.current = null;
  };

  // ─────────────────────────────────────────────
  // Add to cart
  // ─────────────────────────────────────────────

  const handleAddToCart = async () => {
    if (!user) {
      toast('سجّل دخول عشان تضيف للسلة', {
        icon: '🛍️',
      });

      router.push(
        `/auth/login?redirect=${encodeURIComponent(
          router.asPath
        )}`
      );

      return;
    }

    if (
      product.sizes?.length &&
      !selectedSize
    ) {
      toast.error('اختار المقاس الأول');
      return;
    }

    setAdding(true);

    try {
      await addItem({
        productId: product.id,
        size: selectedSize,
        color: selectedColor,
        quantity: 1,
      });
    } finally {
      setAdding(false);
    }
  };

  // ─────────────────────────────────────────────
  // WhatsApp
  // ─────────────────────────────────────────────

  const handleWhatsApp = () => {
    const lines = [
      'مرحباً، أريد طلب المنتج التالي من 2B:',
      '',
      `📦 المنتج: ${product.nameAr}`,
      ...(selectedSize
        ? [`📏 المقاس: ${selectedSize}`]
        : []),
      ...(selectedColor
        ? [`🎨 اللون: ${selectedColor}`]
        : []),
      `💰 السعر: ${finalPrice.toLocaleString()} ج.م`,
      `🔗 ${window.location.href}`,
    ];

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        lines.join('\n')
      )}`,
      '_blank'
    );
  };

  // ─────────────────────────────────────────────
  // SEO
  // ─────────────────────────────────────────────

  const productUrl = `/products/${product.id}`;

  const schemas = [
    buildProductSchema(
      product,
      `${SITE_CONFIG.url}${productUrl}`
    ),

    buildBreadcrumbSchema([
      {
        name: 'الرئيسية',
        url: SITE_CONFIG.url,
      },
      {
        name: 'المنتجات',
        url: `${SITE_CONFIG.url}/products`,
      },
      {
        name: product.nameAr,
        url: `${SITE_CONFIG.url}${productUrl}`,
      },
    ]),
  ];

  // ─────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────

  return (
    <>
      <SeoHead
        title={`${product.nameAr} | ${product.nameEn}`}
        description={
          product.descriptionAr ||
          `اشتري ${product.nameAr} من متجر 2B. ${product.nameEn} — جودة عالية وسعر منافس.`
        }
        image={images[0]}
        url={productUrl}
        type="product"
        product={{
          price: finalPrice,
          currency: 'EGP',
          availability: outOfStock
            ? 'out of stock'
            : 'in stock',
          condition: 'new',
        }}
        schemaJson={schemas}
      />

      <main className="min-h-screen bg-white pt-28 pb-16 mt-">
        <div className="max-w-7xl mx-auto px-6">
          
          {/* ───────────────────────────────────── */}
          {/* Product Main Section */}
          {/* ───────────────────────────────────── */}

     <div className="flex flex-col md:flex-row items-start w-full gap-10 lg:gap-16">

            {/* ─────────────────────────────── */}
            {/* Gallery */}
            {/* ─────────────────────────────── */}

            <div className="w-full md:w-1/2 flex flex-col md:flex-row gap-5 lg:ml-10">

              {/* Main Image */}
              <div className="order-1 md:order-2 flex-1 min-w-0">
                <div
                  className="
                    relative
                    aspect-[3/4]
                    bg-black
                    overflow-hidden
                    rounded-xl
                  "
                  onTouchStart={(e) => {
                    touchStartX.current =
                      e.touches[0].clientX;
                  }}
                  onTouchEnd={handleTouchEnd}
                >
                  {images.length > 0 ? (
                    <img
                      key={activeImage}
                      src={images[activeImage]}
                      alt={product.nameAr}
                      className="
                        w-full
                        h-full
                        object-cover
                        animate-fade-in
                      "
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-beige-400 text-sm">
                      مفيش صورة للمنتج
                    </div>
                  )}

                  {/* Wishlist */}
                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm">
                    <WishlistButton
                      productId={product.id}
                      productName={product.nameAr}
                      size="md"
                    />
                  </div>

                  {/* Arrows */}
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={goPrev}
                        aria-label="الصورة السابقة"
                        className="
                          absolute
                          right-3
                          top-1/2
                          -translate-y-1/2
                          w-9
                          h-9
                          rounded-full
                          bg-white/85
                          hover:bg-white
                          flex
                          items-center
                          justify-center
                          shadow-sm
                          transition-colors
                        "
                      >
                        <ChevronRight size={18} />
                      </button>

                      <button
                        onClick={goNext}
                        aria-label="الصورة التالية"
                        className="
                          absolute
                          left-3
                          top-1/2
                          -translate-y-1/2
                          w-9
                          h-9
                          rounded-full
                          bg-white/85
                          hover:bg-white
                          flex
                          items-center
                          justify-center
                          shadow-sm
                          transition-colors
                        "
                      >
                        <ChevronLeft size={18} />
                      </button>

                      <span className="
                        absolute
                        bottom-3
                        left-1/2
                        -translate-x-1/2
                        text-[11px]
                        bg-dark-900/70
                        text-white
                        px-2.5
                        py-1
                        rounded-full
                      ">
                        {activeImage + 1} / {images.length}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* ───────────────────────────── */}
              {/* Thumbnails */}
              {/* ───────────────────────────── */}

              {images.length > 1 && (
                <div
                  className="
                    order-2
                    md:order-1
                    flex
                    md:flex-col
                    gap-3
                    overflow-x-auto
                    md:overflow-y-auto
                    md:max-h-[640px]
                    md:w-20
                    flex-shrink-0
                    pb-1
                  "
                >
                  {images.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      onClick={() =>
                        setActiveImage(i)
                      }
                      aria-label={`صورة ${i + 1}`}
                      className={`
                        flex-shrink-0
                        w-16
                        h-20
                        md:w-20
                        md:h-24
                        overflow-hidden
                        rounded-lg
                        border-2
                        transition-all
                        ${
                          i === activeImage
                            ? 'border-dark-900'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }
                      `}
                    >
                      <img
                        src={src}
                        alt=""
                        className="
                          w-full
                          h-full
                          object-cover
                        "
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ─────────────────────────────── */}
            {/* Product Details */}
            {/* ─────────────────────────────── */}

           <div className="w-full md:w-1/2 pt-2">

              {/* Product Title */}
              <h1 className="
                font-display
                text-3xl
                md:text-4xl
                text-dark-900
                leading-tight
              ">
                {product.nameAr}
              </h1>

              {/* English Name */}
              {product.nameEn && (
                <p className="text-beige-500 text-sm mt-1">
                  {product.nameEn}
                </p>
              )}

              {/* Rating */}
              {product.reviewCount > 0 && (
                <div className="flex items-center gap-2 mt-3">
                  <StarRating
                    value={product.avgRating}
                    size="sm"
                  />

                  <span className="text-xs text-beige-500">
                    ({product.reviewCount} تقييم)
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="
                flex
                items-center
                gap-3
                mt-5
                flex-wrap
              ">
                <span
                  className={`
                    text-3xl
                    font-bold
                    ${
                      hasDiscount
                        ? 'text-red-600'
                        : 'text-dark-900'
                    }
                  `}
                >
                  {finalPrice.toLocaleString()} ج.م
                </span>

                {hasDiscount && (
                  <>
                    <span className="
                      text-lg
                      text-beige-400
                      line-through
                    ">
                      {price.toLocaleString()} ج.م
                    </span>

                    <span className="
                      bg-red-600
                      text-white
                      text-xs
                      font-bold
                      px-2
                      py-1
                    ">
                      -{discountPercent}%
                    </span>
                  </>
                )}
              </div>

              {/* Description */}
              {product.descriptionAr && (
                <p className="
                  text-sm
                  text-beige-600
                  leading-relaxed
                  mt-5
                ">
                  {product.descriptionAr}
                </p>
              )}

              <div className="
                border-t
                border-cream-200
                my-6
              " />

              {/* Colors */}
              {product.colors?.length > 0 && (
                <div className="mb-6">
                  <p className="
                    text-sm
                    font-medium
                    text-dark-800
                    mb-3
                  ">
                    اللون:{' '}
                    <span className="
                      text-beige-600
                      font-normal
                    ">
                      {selectedColor}
                    </span>
                  </p>

                  <div className="
                    flex
                    gap-2
                    flex-wrap
                  ">
                    {product.colors.map(
                      (c: string) => (
                        <button
                          key={c}
                          onClick={() =>
                            setSelectedColor(c)
                          }
                          className={`
                            px-4
                            py-2
                            text-sm
                            border
                            transition-colors
                            ${
                              selectedColor === c
                                ? 'border-dark-900 bg-dark-900 text-white'
                                : 'border-cream-300 text-dark-700 hover:border-dark-900'
                            }
                          `}
                        >
                          {c}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {product.sizes?.length > 0 && (
                <div className="mb-5">
                  <p className="
                    text-sm
                    font-medium
                    text-dark-800
                    mb-3
                  ">
                    المقاس:{' '}
                    <span className="font-bold">
                      {selectedSize}
                    </span>
                  </p>

                  <div className="
                    flex
                    gap-2
                    flex-wrap
                  ">
                    {product.sizes.map(
                      (s: string) => (
                        <button
                          key={s}
                          onClick={() =>
                            setSelectedSize(s)
                          }
                          className={`
                            min-w-[56px]
                            h-12
                            px-4
                            text-sm
                            font-medium
                            border
                            transition-colors
                            ${
                              selectedSize === s
                                ? 'bg-dark-900 border-dark-900 text-white'
                                : 'border-cream-300 text-dark-800 hover:border-dark-900'
                            }
                          `}
                        >
                          {s}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Size Notice */}
              {product.sizes?.length > 0 && (
                <div className="
                  flex
                  items-start
                  gap-3
                  border
                  border-cream-200
                  bg-cream-50
                  rounded-md
                  p-4
                  mb-6
                ">
                  <Info
                    size={16}
                    className="
                      text-beige-500
                      mt-0.5
                      flex-shrink-0
                    "
                  />

                  <p className="
                    text-xs
                    text-beige-600
                    leading-relaxed
                  ">
                    تنويه هام: يرجى مراجعة المقاس
                    بدقة قبل تأكيد الطلب لضمان
                    اختيار المقاس الأنسب لك.
                  </p>
                </div>
              )}

              {/* Stock */}
              {outOfStock ? (
                <p className="
                  text-sm
                  text-red-600
                  font-medium
                  mb-4
                ">
                  نفد المخزون حالياً
                </p>
              ) : product.stock > 0 &&
                product.stock <= 5 ? (
                <p className="
                  text-xs
                  text-red-500
                  mb-4
                ">
                  متبقي {product.stock} قطع فقط
                </p>
              ) : null}

              {/* Buttons */}
  <div className="
                flex
                flex-row
                gap-3
                w-full
              ">
                <button
                  onClick={handleAddToCart}
                  disabled={outOfStock || adding}
                  className="
                    flex-1
                    bg-dark-900
                    text-white
                    h-12
                    sm:h-14
                    flex
                    items-center
                    justify-center
                    gap-2
                    text-xs
                    sm:text-sm
                    font-bold
                    hover:bg-dark-800
                    transition-colors
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                    rounded-md
                  "
                >
                  <ShoppingBag size={18} />

                  {adding
                    ? 'جاري...'
                    : 'أضف للسلة'}
                </button>

                <button
                  onClick={handleWhatsApp}
                  className="
                    flex-1
                    bg-[#25D366] 
                    hover:bg-[#1DA851]
                    text-white
                    h-12
                    sm:h-14
                    flex
                    items-center
                    justify-center
                    gap-2
                    text-xs
                    sm:text-sm
                    font-bold
                    transition-colors
                    rounded-md
                    shadow-sm
                  "
                >
                  <WhatsAppButton />

                  اطلب واتساب
                </button>
              </div>

              {/* Features */}
              <ul className="
                mt-8
                space-y-2.5
                text-sm
                text-beige-600
              ">
                {[
                  'خامات عالية الجودة',
                  'يتوفر شحن سريع',
                  'استرجاع مجاني خلال 14 يوماً',
                ].map((t) => (
                  <li
                    key={t}
                    className="
                      flex
                      items-center
                      gap-2
                    "
                  >
                    <Check
                      size={14}
                      className="
                        text-gold-500
                        flex-shrink-0
                      "
                    />

                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ───────────────────────────────────── */}
          {/* Reviews */}
          {/* ───────────────────────────────────── */}

          <div className="mt-20">
            <ProductReviews
              productId={product.id}
            />
          </div>
        </div>
      </main>
    </>
  );
}