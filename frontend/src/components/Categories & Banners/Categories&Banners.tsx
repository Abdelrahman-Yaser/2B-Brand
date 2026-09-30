import Link from 'next/link';
import Image from 'next/image';

// استيراد الصور والأيقونات
import hoodies from '../../assets/svg/hoodies.svg';
import socks from '../../assets/svg/socks.svg';
import t_shirt from '../../assets/svg/t_shirt.svg';
import pants from '../../assets/svg/pants.svg';
import jacket from '../../assets/svg/jacket.svg';
import accessories from '../../assets/svg/accessories.svg';
import high_quality from '../../assets/high_quality.jpg';
import comfort_first from '../../assets/comfort_first.jpg';

// شلنا { categories } من هنا لأننا هنعرفها جوه الكومبوننت
export default function CategoriesBanners() {
  
  // تعريف الـ categories باستخدام الأيقونات اللي عملت لها استيراد فوق
  const categories = [
    { name: 'Hoodies', icon: hoodies },
    { name: 'Socks', icon: socks }, 
    { name: 'T-Shirts', icon: t_shirt },
    { name: 'Pants', icon: pants },
    { name: 'Jackets', icon: jacket },
    { name: 'Accessories', icon: accessories }
  ];

  return (
    <section className="max-w-7xl mx-auto px-2 sm:px-6 py-6 sm:py-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 sm:gap-8 items-center">
        
        {/* Left Side: Categories (6 columns on mobile) */}
<div className="xl:col-span-7 grid grid-cols-6 sm:flex sm:flex-wrap justify-between items-start gap-1 sm:gap-4 px-1 sm:px-2 order-1 xl:order-1 w-full">
  {categories.map((cat) => (
    <Link
      href={`/category/${cat.name.toLowerCase()}`}
      key={cat.name}
      className="group flex flex-col items-center gap-1 sm:gap-2 transition-transform hover:-translate-y-1"
    >
      {/* Square image container */}
      <div className="w-[50px] h-[50px] sm:w-[90px] sm:h-[90px] aspect-square rounded-full bg-[#F4EFEA]/60 group-hover:bg-[#EBEBEB] flex items-center justify-center transition-colors mx-auto overflow-hidden">
        <div className="w-[75%] h-[75%] aspect-square flex items-center justify-center">
          <Image
            src={cat.icon}
            alt={cat.name}
            width={100}
            height={100}
            className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-110 rounded-full"
          />
        </div>
      </div>

      <span className="text-[9px] sm:text-sm font-semibold text-black tracking-tight text-center">
        {cat.name}
      </span>
    </Link>
  ))}
</div>

        {/* Right Side: Feature Banner Cards */}
        <div className="xl:col-span-5 hidden sm:grid grid-cols-2 gap-4 order-2 xl:order-2">
          
          {/* High Quality Banner */}
          <div className="bg-[#EFE9E1] rounded-2xl overflow-hidden group grid grid-cols-2 min-h-[180px]">
            <div className="p-2 flex items-center flex-col justify-center text-center">
              <h4 className="text-lg sm:text-xl font-black tracking-tight text-black mb-1 leading-tight">
                HIGH <br /> QUALITY
              </h4>
              <p className="text-xs text-gray-700 mt-1 leading-snug">
                Premium materials built to last.
              </p>
            </div>
            <div className="relative h-full w-full overflow-hidden">
              <Image 
                src={high_quality} 
                alt="High Quality" 
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105" 
              />
            </div>
          </div>

          {/* Comfort First Banner */}
          <div className="bg-[#EBEBEB] rounded-2xl overflow-hidden group grid grid-cols-2 min-h-[180px]">
            <div className="p-2 flex flex-col items-center justify-center text-center">
              <h4 className="text-lg sm:text-xl font-black tracking-tight text-black mb-1 leading-tight">
                COMFORT <br /> FIRST
              </h4>
              <p className="text-xs text-gray-800 font-medium leading-snug mt-1">
                Designed for comfort in every move.
              </p>
            </div>
            <div className="relative h-full w-full overflow-hidden">
              <Image 
                src={comfort_first} 
                alt="Comfort First" 
                fill
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105" 
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}