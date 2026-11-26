import React from 'react';
import Link from 'next/link';

interface CardItem {
  id: string | number;
  title: string;
  badge?: string;
  imageUrl?: string;
  link: string;
}

interface CategoriesGridProps {
  largeCard?: CardItem;
  smallTopCard?: CardItem;
  smallBottomCard?: CardItem;
}

const DEFAULT_LARGE_CARD: CardItem = {
  id: 1,
  title: 'هودي',
  badge: 'إصدار محدود',
  imageUrl: "https://res.cloudinary.com/ynkddei3/image/upload/v1795618434/IMG_1082.jpg",
  link: '/category/hoodie',
};

const DEFAULT_SMALL_TOP_CARD: CardItem = {
  id: 2,
  title: 'راحة الريلاكس فيت',
  badge: 'الريلاكس فيت',
  imageUrl: 'https://res.cloudinary.com/ynkddei3/image/upload/v1791386296/WhatsApp_Image_2026-10-07_at_15.27.26.jpg',
  link: '/category/relaxed-fit',
};

const DEFAULT_SMALL_BOTTOM_CARD: CardItem = {
  id: 3,
  title: 'بناطيل صيفية مريحة',
  badge: 'بناطيل',
  imageUrl: 'https://res.cloudinary.com/ynkddei3/image/upload/v1790584196/photo_2026-09-24_16.14.44.jpg',
  link: '/category/pants',
};

function getSafeImageUrl(url: string | undefined, fallback: string): string {
  if (!url || url.trim() === '' || url === './') {
    return fallback;
  }
  return url;
}

export default function CategoriesGrid({
  largeCard = DEFAULT_LARGE_CARD,
  smallTopCard = DEFAULT_SMALL_TOP_CARD,
  smallBottomCard = DEFAULT_SMALL_BOTTOM_CARD,
}: CategoriesGridProps) {
    console.log('🔥 CategoriesGrid is rendering');

  console.log('IMAGE URLS:', {
    top: smallTopCard.imageUrl,
    bottom: smallBottomCard.imageUrl,
    large: largeCard.imageUrl,
  });
  const topSrc = getSafeImageUrl(smallTopCard.imageUrl, DEFAULT_SMALL_TOP_CARD.imageUrl!);
  const bottomSrc = getSafeImageUrl(smallBottomCard.imageUrl, DEFAULT_SMALL_BOTTOM_CARD.imageUrl!);
  const largeSrc = getSafeImageUrl(largeCard.imageUrl, DEFAULT_LARGE_CARD.imageUrl!);


console.log('CategoriesGrid Images:', {
  topSrc,
  bottomSrc,
  largeSrc,
});
  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
        {/* Left Side: Two small cards stacked vertically */}
        <div className="flex flex-col gap-5 order-2 md:order-1">
          <Link
            href={smallTopCard.link}
            className="group relative block aspect-[4/3] md:h-[290px] overflow-hidden rounded-2xl bg-gray-100 transition-all duration-300 hover:shadow-lg"
          >
            <img
              src={topSrc}
              alt={smallTopCard.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-5 right-5 text-right flex flex-col items-end gap-1">
              {smallTopCard.badge && (
                <span className="text-[10px] md:text-xs text-dark-900 bg-white/90 px-2 py-0.5 rounded-full font-medium">
                  {smallTopCard.badge}
                </span>
              )}
              <h3 className="text-white text-base md:text-xl font-bold font-display">
                {smallTopCard.title}
              </h3>
            </div>
          </Link>

          <Link
            href={smallBottomCard.link}
            className="group relative block aspect-[4/3] md:h-[290px] overflow-hidden rounded-2xl bg-gray-100 transition-all duration-300 hover:shadow-lg"
          >
            <img
              src={bottomSrc}
              alt={smallBottomCard.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-5 right-5 text-right flex flex-col items-end gap-1">
              {smallBottomCard.badge && (
                <span className="text-[10px] md:text-xs text-dark-900 bg-white/90 px-2 py-0.5 rounded-full font-medium">
                  {smallBottomCard.badge}
                </span>
              )}
              <h3 className="text-white text-base md:text-xl font-bold font-display">
                {smallBottomCard.title}
              </h3>
            </div>
          </Link>
        </div>

        {/* Right Side: Big Card */}
        <div className="order-1 md:order-2">
          <Link
            href={largeCard.link}
            className="group relative block h-[350px] md:h-[600px] w-full overflow-hidden rounded-2xl bg-gray-100 transition-all duration-300 hover:shadow-lg"
          >
            <img
              src={largeSrc}
              alt={largeCard.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-6 right-6 text-right flex flex-col items-end gap-1.5">
              {largeCard.badge && (
                <span className="text-[10px] md:text-xs text-dark-900 bg-white/90 px-2.5 py-0.5 rounded-full font-medium">
                  {largeCard.badge}
                </span>
              )}
              <h2 className="text-white text-lg md:text-2xl font-bold font-display">
                {largeCard.title}
              </h2>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}