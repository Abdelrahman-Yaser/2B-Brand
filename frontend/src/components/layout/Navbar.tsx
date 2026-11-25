import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router'; // 💡 استدعاء useRouter
import {
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  Heart,
  Settings,
  Building2,
} from 'lucide-react';

import {
  useCartStore,
  useAuthStore,
  useWishlistStore,
} from '../../lib/store';

const navLinks = [
  {
    href: '/products?type=hoodie',
    labelAr: 'هودي',
    labelEn: 'Hoodies',
  },  
  {
    href: '/products?type=pants',
    labelAr: 'بناطيل',
    labelEn: 'Pants',
  },
  {
    href: '/products?type=jackets',
    labelAr: 'جاكيت',
    labelEn: 'Jackets',
  },
  {
    href: '/products?type=socks',
    labelAr: 'شرابات',
    labelEn: 'Socks',
  },
  {
    href: '/products?type=Accessories',
    labelAr: 'اكسسوارات',
    labelEn: 'Accessories',
  },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const router = useRouter(); // 💡 تعريف الـ router
  const { totalItems, openCart } = useCartStore();

  const {
    count: wishlistCount,
    fetch: fetchWishlist,
  } = useWishlistStore();

  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (user) {
      fetchWishlist();
    }
  }, [user, fetchWishlist]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };
// 
  const handleMobileCart = () => {
    openCart();
    closeMobileMenu();
  };
// دالة لاستخراج أول حرفين من اسم المستخدم
  const getUserInitials = (name) => {
    if (!name) return 'U'; // حرف افتراضي لو مفيش اسم
    const nameArray = name.trim().split(' ');
    if (nameArray.length >= 2) {
      return (nameArray[0][0] + nameArray[1][0]).toUpperCase();
    }
    return nameArray[0].substring(0, 2).toUpperCase();
  };
  // 💡 دالة تغيير اللغة
  const toggleLanguage = () => {
    const nextLocale = router.locale === 'ar' ? 'en' : 'ar';
    router.push(router.pathname, router.asPath, { locale: nextLocale });
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white backdrop-blur-sm shadow-sm border-b border-white-200'
          : 'bg-white/70 backdrop-blur-sm border-b border-white-100'
      }`}
    >
      {/* =====================================================
          TOP BAR
      ====================================================== */}
      <div className="bg-dark-900 text-white text-center py-1 text-xs tracking-widest">
        توصيل مجاني على الطلبات فوق ٢٠٠٠ جنيه ✦ Free Shipping Over EGP 2000
      </div>

      {/* =====================================================
          MAIN NAVBAR
      ====================================================== */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="relative flex items-center justify-between">

          {/* ========== MOBILE LEFT: Menu + Search + Lang ========== */}
          <div className="flex md:hidden items-center gap-4">
            <button
              type="button"
              className="text-dark-700"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <Link
              href="/search"
              className="text-dark-700"
              aria-label="Search"
              onClick={closeMobileMenu}
            >
              <Search size={22} />
            </Link>

            {/* 💡 زرار اللغة في الموبايل */}
            <button
              onClick={toggleLanguage}
              className="text-[11px] font-bold text-dark-700 border border-gray-300 px-2 py-1 rounded hover:bg-gray-50 transition-colors"
            >
              {router.locale === 'ar' ? 'EN' : 'ع'}
            </button>
          </div>

          {/* ========== LOGO ========== */}
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0 text-center md:text-right"
          >
            <span className="font-display text-3xl tracking-[0.1em] text-gold-500">
              2B
            </span>

            {/* Desktop only */}
            <div className="hidden md:block text-[9px] tracking-[0.5em] text-beige-600 uppercase mt-0.5">
              Fashion Store
            </div>
          </Link>

          {/* ========== DESKTOP NAVIGATION ========== */}
          <div className="hidden md:flex items-center gap-8">

            {/* CATEGORY LINKS */}
            <div className="flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-dark-700 hover:text-gold-500 text-sm tracking-widest uppercase transition-colors font-medium"
                >
                  {/* 💡 عرض الاسم بناءً على اللغة */}
                  {router.locale === 'ar' ? link.labelAr : link.labelEn}
                </Link>
              ))}
            </div>

            {/* ICONS + ADMIN LINKS */}
            <div className="flex items-center gap-4 border-r border-white-300 pr-6">

              {/* 💡 زرار اللغة في الديسكتوب */}
              <button
                onClick={toggleLanguage}
                className="text-xs font-bold text-dark-700 border border-gray-300 px-2.5 py-1 rounded hover:text-gold-500 hover:border-gold-500 transition-colors"
              >
                {router.locale === 'ar' ? 'EN' : 'ع'}
              </button>

              {/* Search */}
              <Link
                href="/search"
                className="text-dark-700 hover:text-gold-500 transition-colors"
                aria-label="Search"
              >
                <Search size={18} />
              </Link>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="relative text-dark-700 hover:text-red-400 transition-colors"
                aria-label="Wishlist"
              >
                <Heart size={18} />

                {wishlistCount > 0 && (
                  <span className="absolute -top-2 -left-2 bg-red-400 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* ADMIN LINKS */}
              {isAdmin && (
                <div className="flex items-center gap-2">
                  <Link
                    href="/admin"
                     className="px-5 py-2 bg-dark-900 text-white text-sm font-bold rounded-full shadow-md hover:shadow-lg hover:bg-black hover:-translate-y-0.5 active:scale-95 active:shadow-sm transition-all duration-200 ease-out flex items-center justify-center gap-2"
                  >
                    <Settings size={12} />
                    <span>ADMIN</span>
                  </Link>

                  <Link
                    href="/suppliers"
                     className="px-5 py-2 bg-dark-900 text-white text-sm font-bold rounded-full shadow-md hover:shadow-lg hover:bg-black hover:-translate-y-0.5 active:scale-95 active:shadow-sm transition-all duration-200 ease-out flex items-center justify-center gap-2"
                  >
                    <Building2 size={12} />
                    <span>SUPPLIERS</span>
                  </Link>
                </div>
              )}

              {/* ACCOUNT */}
  {/* ACCOUNT */}
              <Link
                href={user ? '/account' : '/auth/login'}
                className="text-dark-700 hover:text-gold-500 transition-colors flex items-center justify-center"
                aria-label={user ? 'Account' : 'Login'}
              >
                {user ? (
                  <div className="w-6 h-6 rounded-full bg-dark-900 text-white flex items-center justify-center text-[10px] font-bold tracking-wider hover:bg-gold-500 transition-colors">
                    {getUserInitials(user.name)}
                  </div>
                ) : (
                  <User size={18} />
                )}
              </Link>

              {/* CART */}
              <button
                type="button"
                onClick={openCart}
                className="relative text-dark-700 hover:text-gold-500 transition-colors"
                aria-label="Shopping cart"
              >
                <ShoppingBag size={18} />

                {totalItems() > 0 && (
                  <span className="absolute -top-2 -left-2 bg-white text-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {totalItems()}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ========== MOBILE RIGHT: Account + Cart ========== */}
{/* ========== MOBILE RIGHT: Account + Cart ========== */}
          <div className="flex md:hidden items-center gap-4">
            <Link
              href={user ? '/account' : '/auth/login'}
              className="text-dark-700 flex items-center justify-center"
              aria-label={user ? 'Account' : 'Login'}
              onClick={closeMobileMenu}
            >
              {user ? (
                <div className="w-7 h-7 rounded-full bg-dark-900 text-white flex items-center justify-center text-[11px] font-bold tracking-wider">
                  {getUserInitials(user.name)}
                </div>
              ) : (
                <User size={22} />
              )}
            </Link>

            <button

              type="button"
              onClick={handleMobileCart}
              className="relative text-dark-700"
              aria-label="Shopping cart"
            >
              <ShoppingBag size={22} />

              {totalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-white text-black text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center font-bold">
                  {totalItems()}
                </span>
              )}
            </button>
          </div>

        </div>
      </div>

      {/* =====================================================
          MOBILE MENU
      ====================================================== */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-white-200 px-6 py-4">

          {/* CATEGORY LINKS */}
          <div className="space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-dark-700 text-sm tracking-widest uppercase py-2 border-b border-white-100"
                onClick={closeMobileMenu}
              >
                {/* 💡 عرض الاسم بناءً على اللغة في قائمة الموبايل */}
                {router.locale === 'ar' ? link.labelAr : link.labelEn}
              </Link>
            ))}
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex gap-4 pt-4 flex-wrap">

            {/* Wishlist */}
            <Link
              href="/wishlist"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 text-sm text-dark-700"
            >
              <Heart size={16} />
              <span>
                {router.locale === 'ar' ? 'المفضلة' : 'Wishlist'}
                {wishlistCount > 0 && ` (${wishlistCount})`}
              </span>
            </Link>

            {/* ADMIN + SUPPLIERS */}
            {isAdmin && (
              <div className="w-full flex flex-col gap-2 pt-2 border-t border-white-200">
                <Link
                  href="/admin"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 text-sm font-bold text-gold-600 py-2"
                >
                  <Settings size={16} />
                  <span>{router.locale === 'ar' ? 'لوحة التحكم' : 'Dashboard'}</span>
                </Link>

                <Link
                  href="/suppliers"
                  onClick={closeMobileMenu}
                  className="px-8 py-3 bg-dark-900 text-white text-sm font-bold rounded-full shadow-md hover:shadow-lg hover:bg-black hover:-translate-y-0.5 active:scale-95 active:shadow-sm transition-all duration-200 ease-out flex items-center justify-center gap-2"
                >
                  <Building2 size={16} />
                  <span>Suppliers</span>
                </Link>
              </div>
            )}

          </div>
        </div>
      )}
    </nav>
  );
}