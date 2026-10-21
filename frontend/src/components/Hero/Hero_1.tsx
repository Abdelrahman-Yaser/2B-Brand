'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

// import images for mobile
import M_img1 from '../../assets/hero/mobile/hoodie.svg';
import M_img2 from '../../assets/hero/mobile/weater.svg';
import M_img3 from '../../assets/hero/mobile/half_zip_sweatshirt.svg';
import M_img4 from '../../assets/hero/mobile/black_pants.svg';

// import images for desktop
import d_t1 from '../../assets/hero/disktop/hero2.jpeg';
import d_t2 from '../../assets/hero/disktop/black_pants.svg';

const slides = [
  {
    id: 1,
    type: 'image', // حددنا النوع صورة
    mobileMedia: M_img1,
    desktopMedia: d_t1,
  },
  {
    id: 2,
    type: 'image', // حددنا النوع صورة
    mobileMedia: M_img2,
    desktopMedia: d_t2,
  },
  {
    id: 3,
    type: 'image', // حددنا النوع صورة
    mobileMedia: M_img3,
    desktopMedia: d_t2,
  },
  {
    id: 4,
    type: 'image', // حددنا النوع صورة
    mobileMedia: M_img4,
    desktopMedia: d_t2,
  },
];

export default function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;

    // زودت الوقت لـ 8 ثواني علشان لو فيه فيديو يلحق يعرض جزء منه
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 8000); 

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  return (
    <section className="w-full  md:py-12 mt-28">
      <div className="w-full">
        <div className="flex flex-col items-center gap-8 w-full">
          
          <div className="relative w-full h-[50vh] sm:h-[60vh] lg:h-[80vh] overflow-hidden group">
            
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                {slide.type === 'video' ? (
                  <>
                    {/* فيديو الموبايل */}
                    <video
                      src={slide.mobileMedia}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="object-cover w-full h-full block lg:hidden"
                    />
                    {/* فيديو الديسكتوب */}
                    <video
                      src={slide.desktopMedia}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="object-cover w-full h-full hidden lg:block"
                    />
                  </>
                ) : (
                  <>
                    {/* صورة الموبايل */}
                    <Image
                      src={slide.mobileMedia}
                      alt={`Hero Slide ${index + 1} - Mobile`}
                      fill
                      priority={index === 0} 
                      className="object-cover object-center block lg:hidden"
                    />
                    {/* صورة الديسكتوب */}
                    <Image
                      src={slide.desktopMedia}
                      alt={`Hero Slide ${index + 1} - Desktop`}
                      fill
                      priority={index === 0}
                      className="object-cover object-center hidden lg:block"
                    />
                  </>
                )}
              </div>
            ))}

            {/* أزرار التحكم والنقاط (مخفية إذا كان هناك شريحة واحدة فقط) */}
            {slides.length > 1 && (
              <>
                <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-[#C8A97E] text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
                </button>
                <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-[#C8A97E] text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                  {slides.map((_, index) => (
                    <button key={index} onClick={() => setCurrentSlide(index)} className={`h-2 rounded-full transition-all duration-300 ${index === currentSlide ? 'bg-[#C8A97E] w-8' : 'bg-white/50 w-2 hover:bg-white'}`} />
                  ))}
                </div>
              </>
            )}
          </div>

<div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full justify-center px-4 rounded">
  <Link
    href="/products"
    className="group relative overflow-hidden bg-[#111111] text-white font-semibold py-3.5 sm:py-4 px-9 sm:px-12 text-sm tracking-[0.12em] text-center w-full sm:w-auto transition-all duration-300 hover:bg-[#C8A97E] hover:text-black rounded"
  >
    <span className="relative z-10">SHOP NOW</span>
  </Link>

  <Link
    href="/collections"
    className="group bg-white border border-[#111111] text-[#111111] font-semibold py-3.5 sm:py-4 px-9 sm:px-12 text-sm tracking-[0.12em] text-center w-full sm:w-auto transition-all duration-300 hover:bg-[#111111] hover:text-white rounded"
  >
    BROWSE COLLECTION
  </Link>
</div>
          
        </div>
      </div>
    </section>
  );
}