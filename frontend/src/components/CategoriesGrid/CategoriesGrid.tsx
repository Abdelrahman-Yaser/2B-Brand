import React from 'react';
import Link from 'next/link';

interface CardItem {
  id: string | number;
  title: string;
  badge?: string;
  imageUrl: string;
  link: string;
}

interface CategoriesGridProps {
  largeCard?: CardItem;
  smallTopCard?: CardItem;
  smallBottomCard?: CardItem;
}

export default function CategoriesGrid({
  largeCard = {
    id: 1,
    title: 'هودي الإصدار الخاص',
    badge: 'إصدار خاص',
    imageUrl: '/images/hero-hoodie.jpg',
    link: '/category/hoodie',
  },
  smallTopCard = {
    id: 2,
    title: 'راحة الريلاكس فيت',
    badge: 'الريلاكس فيت',
    imageUrl: '/images/relaxed-fit.jpg',
    link: '/category/relaxed-fit',
  },
  smallBottomCard = {
    id: 3,
    title: 'بناطيل صيفية مريحة',
    badge: 'بناطيل',
    imageUrl: '/images/pants.jpg',
    link: '/category/pants',
  },
}: CategoriesGridProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-12">
      {/* Grid Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
        
        {/* Left Side: Two small cards stacked vertically */}
        <div className="flex flex-col gap-5 order-2 md:order-1">
          {/* Small Top Card */}
          <Link 
            href={smallTopCard.link}
            className="group relative block aspect-[4/3] md:h-[290px] overflow-hidden rounded-2xl bg-gray-100 transition-all duration-300 hover:shadow-lg"
          >
            <img
              src={smallTopCard.imageUrl}
              alt={smallTopCard.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Dark gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
            
            {/* Content */}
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

          {/* Small Bottom Card */}
          <Link 
            href={smallBottomCard.link}
            className="group relative block aspect-[4/3] md:h-[290px] overflow-hidden rounded-2xl bg-gray-100 transition-all duration-300 hover:shadow-lg"
          >
            <img
              src={smallBottomCard.imageUrl}
              alt={smallBottomCard.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
            
            {/* Content */}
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

        {/* Right Side: Big Card (Taking full height of the 2 stacked on desktop) */}
        <div className="order-1 md:order-2">
          <Link 
            href={largeCard.link}
            className="group relative block h-[350px] md:h-[600px] w-full overflow-hidden rounded-2xl bg-gray-100 transition-all duration-300 hover:shadow-lg"
          >
            <img
              src={largeCard.imageUrl}
              alt={largeCard.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
            
            {/* Content */}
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