import React from 'react';
import Link from 'next/link';

interface HeroSectionProps {
  imageUrl?: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
}

export default function HeroSection({
  imageUrl = 'https://res.cloudinary.com/ynkddei3/image/upload/v1795618434/IMG_1082.jpg',
  title = 'تشكيلة الشتوية الجديدة',
  subtitle = 'تصاميم شتوية تجمع بين الأناقة والراحة، وتمنحك الدفء والثقة في كل خطوة.',
  buttonText = 'اكتشف التشكيلة',
  buttonLink = '/products',
}: HeroSectionProps) {
  const safeImageUrl = imageUrl && imageUrl.trim() !== '' && imageUrl !== './'
    ? imageUrl
    : '/images/hero-hoodie.jpg';

  return (
    <section className="relative w-full h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 w-full h-full">
        <img
          src={safeImageUrl}
          alt={title}
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 md:mb-6 tracking-wide drop-shadow-md">
          {title}
        </h1>

        <p className="text-sm md:text-lg text-gray-200 mb-8 max-w-2xl leading-relaxed drop-shadow-sm">
          {subtitle}
        </p>

        <Link
          href={buttonLink}
          className="px-8 py-3 border border-white text-white text-sm md:text-base font-medium hover:bg-white hover:text-black transition-colors duration-300"
        >
          {buttonText}
        </Link>
      </div>
    </section>
  );
}