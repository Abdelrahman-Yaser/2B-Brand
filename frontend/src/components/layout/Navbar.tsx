'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, User, Search, Menu, X, Heart } from 'lucide-react';
import { useCartStore, useAuthStore, useWishlistStore } from '../../lib/store';

const navLinks = [
  { href: '/products?gender=men', labelAr: 'رجالي', labelEn: 'Men' },
  { href: '/products?gender=women', labelAr: 'حريمي', labelEn: 'Women' },
  { href: '/products?type=sneakers', labelAr: 'كوتشي', labelEn: 'Sneakers' },
  { href: '/products?type=tshirt', labelAr: 'تيشرتات', labelEn: 'T-Shirts' },
  { href: '/products?type=pants', labelAr: 'بناطيل', labelEn: 'Pants' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems, openCart } = useCartStore();
  const { count: wishlistCount, fetch: fetchWishlist } = useWishlistStore();
  const { user, logout } = useAuthStore();

  useEffect(() => {
    if (user) {
      fetchWishlist();
    }
  }, [user]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'bg-cream-50/95 backdrop-blur-sm shadow-sm border-b border-cream-200' : 'bg-transparent'
      }`}>
        {/* Top bar */}
        <div className="bg-dark-900 text-cream-200 text-center py-2 text-xs tracking-widest">
          توصيل مجاني على الطلبات فوق ٥٠٠ جنيه ✦ Free Shipping Over EGP 500
        </div>

        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left: Nav links */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.slice(0, 2).map((l) => (
                <Link key={l.href} href={l.href}
                  className="text-dark-700 hover:text-gold-500 text-sm tracking-widest uppercase transition-colors font-medium">
                  {l.labelAr}
                </Link>
              ))}
            </div>

            {/* Center: Logo */}
            <Link href="/" className="flex-1 md:flex-none text-center">
              <span className="font-display text-3xl font-bold tracking-[0.3em] text-dark-800">LUXE</span>
              <div className="text-[9px] tracking-[0.5em] text-beige-600 uppercase mt-0.5">Fashion Store</div>
            </Link>

            {/* Right: Icons + links */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.slice(2).map((l) => (
                <Link key={l.href} href={l.href}
                  className="text-dark-700 hover:text-gold-500 text-sm tracking-widest uppercase transition-colors font-medium">
                  {l.labelAr}
                </Link>
              ))}
              <div className="flex items-center gap-4 mr-4 border-r border-cream-300 pr-4">
                <Link href="/search" className="text-dark-700 hover:text-gold-500 transition-colors">
                  <Search size={18} />
                </Link>
                <Link href="/wishlist" className="relative text-dark-700 hover:text-red-400 transition-colors">
                  <Heart size={18} />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-2 -left-2 bg-red-400 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                {user?.role === 'admin' && (
                  <Link href="/admin"
                    className="text-[10px] tracking-widest uppercase bg-dark-800 text-gold-400 px-2.5 py-1 hover:bg-gold-600 hover:text-cream-100 transition-colors">
                    ADMIN
                  </Link>
                )}
                {user ? (
                  <Link href="/account" className="text-dark-700 hover:text-gold-500 transition-colors">
                    <User size={18} />
                  </Link>
                ) : (
                  <Link href="/auth/login" className="text-dark-700 hover:text-gold-500 transition-colors">
                    <User size={18} />
                  </Link>
                )}
                <button onClick={openCart}
                  className="relative text-dark-700 hover:text-gold-500 transition-colors">
                  <ShoppingBag size={18} />
                  {totalItems() > 0 && (
                    <span className="absolute -top-2 -left-2 bg-gold-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {totalItems()}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Mobile menu button */}
            <button className="md:hidden text-dark-700" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden bg-cream-50 border-t border-cream-200 px-6 py-4 space-y-3">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href}
                className="block text-dark-700 text-sm tracking-widest uppercase py-2 border-b border-cream-100"
                onClick={() => setMobileOpen(false)}>
                {l.labelAr} / {l.labelEn}
              </Link>
            ))}
            <div className="flex gap-4 pt-2">
              <button onClick={() => { openCart(); setMobileOpen(false); }}
                className="flex items-center gap-2 text-sm text-dark-700">
                <ShoppingBag size={16} /> السلة {totalItems() > 0 && `(${totalItems()})`}
              </button>
              <Link href="/wishlist" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-sm text-dark-700">
                <Heart size={16} /> المفضلة {wishlistCount > 0 && `(${wishlistCount})`}
              </Link>
              {user?.role === 'admin' && (
                <Link href="/admin" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 text-sm font-bold text-gold-600">
                  ⚙ لوحة التحكم
                </Link>
              )}
              <Link href={user ? '/account' : '/auth/login'} onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-sm text-dark-700">
                <User size={16} /> {user ? user.name : 'تسجيل دخول'}
              </Link>
            </div>
          </div>
        )}
      </nav>
  );
}
