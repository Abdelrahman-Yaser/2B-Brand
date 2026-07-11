'use client';
import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useWishlistStore, useAuthStore } from '../../lib/store';
import toast from 'react-hot-toast';
import { useRouter } from 'next/router';

interface Props {
  productId: string;
  productName?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'pill'; // icon = floating heart, pill = button with text
  className?: string;
}

const SIZES = {
  sm: 14,
  md: 18,
  lg: 22,
};

export default function WishlistButton({
  productId,
  productName,
  size = 'md',
  variant = 'icon',
  className = '',
}: Props) {
  const { has, toggle, isLoading } = useWishlistStore();
  const { user } = useAuthStore();
  const router = useRouter();
  const [animating, setAnimating] = useState(false);

  const inWishlist = has(productId);
  const px = SIZES[size];

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast('سجل دخول عشان تحفظ المنتجات', {
        icon: '💛',
        duration: 3000,
      });
      router.push('/auth/login');
      return;
    }

    setAnimating(true);
    const added = await toggle(productId);
    setTimeout(() => setAnimating(false), 400);

    if (added) {
      toast.success(
        productName ? `اتضاف "${productName}" للمفضلة ♥` : 'اتضاف للمفضلة ♥',
        { duration: 2000 },
      );
    } else {
      toast('اتشال من المفضلة', { icon: '🤍', duration: 1500 });
    }
  };

  if (variant === 'pill') {
    return (
      <button
        onClick={handleClick}
        disabled={isLoading}
        className={`flex items-center gap-2 border transition-all duration-300 px-4 py-2.5 text-sm disabled:opacity-50 ${
          inWishlist
            ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100'
            : 'border-cream-300 text-dark-700 hover:border-gold-400 hover:text-gold-500'
        } ${className}`}
      >
        <Heart
          size={px}
          className={`transition-all duration-300 ${animating ? 'scale-150' : 'scale-100'}`}
          fill={inWishlist ? 'currentColor' : 'none'}
        />
        {inWishlist ? 'في المفضلة' : 'أضف للمفضلة'}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      title={inWishlist ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
      className={`transition-all duration-200 disabled:opacity-50 ${className}`}
    >
      <Heart
        size={px}
        className={`transition-all duration-300 ${
          animating ? 'scale-150' : 'scale-100'
        } ${
          inWishlist
            ? 'fill-red-400 text-red-400'
            : 'text-dark-600 hover:text-red-400'
        }`}
      />
    </button>
  );
}
