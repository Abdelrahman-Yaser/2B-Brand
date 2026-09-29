
import { useState, useEffect } from 'react';
import Link from 'next/link';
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
    href: '/products?type=Accessories',
    labelAr: 'اكسسوارات',
    labelEn: 'Accessories',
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
    href: '/products?type=pants',
    labelAr: 'بناطيل',
    labelEn: 'Pants',
  },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { totalItems, openCart } = useCartStore();

  const {
    count: wishlistCount,
    fetch: fetchWishlist,
  } = useWishlistStore();

  const { user } = useAuthStore();

  /*
   * Check if current user is admin.
   *
   * IMPORTANT:
   * This is only for controlling what appears in the UI.
   * Real authorization must still happen on the backend.
   */
  const isAdmin = user?.role === 'admin';

  /*
   * Fetch wishlist when user logs in.
   */
  useEffect(() => {
    if (user) {
      fetchWishlist();
    }
  }, [user, fetchWishlist]);

  /*
   * Navbar scroll effect.
   */
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  /*
   * Close mobile menu.
   */
  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  /*
   * Open cart and close mobile menu.
   */
  const handleMobileCart = () => {
    openCart();
    closeMobileMenu();
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white backdrop-blur-sm shadow-sm border-b border-cream-200'
          : 'bg-transparent'
      }`}
    >
      {/* =====================================================
          TOP BAR
      ====================================================== */}
      <div className="bg-dark-900 text-cream-200 text-center py-2 text-xs tracking-widest">
        توصيل مجاني على الطلبات فوق ٥٠٠ جنيه ✦ Free Shipping Over EGP 500
      </div>

      {/* =====================================================
          MAIN NAVBAR
      ====================================================== */}
      <div className="max-w-7xl mx-auto px-2 py-4 ">
        <div className="flex items-center justify-between">

          {/* =================================================
              LOGO
          ================================================= */}
          <Link
            href="/"
            className="text-right"
            onClick={closeMobileMenu}
          >
            <span className="font-display text-3xl font-bold tracking-[0.3em] text-dark-800">
              2B
            </span>

            <div className="text-[9px] tracking-[0.5em] text-beige-600 uppercase mt-0.5">
              Fashion Store
            </div>
          </Link>

          {/* =================================================
              DESKTOP NAVIGATION
          ================================================= */}
          <div className="hidden md:flex items-center gap-8">

            {/* ===============================
                CATEGORY LINKS
            ================================ */}
            <div className="flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-dark-700 hover:text-gold-500 text-sm tracking-widest uppercase transition-colors font-medium"
                >
                  {link.labelAr}
                </Link>
              ))}
            </div>

            {/* ===============================
                ICONS + ADMIN LINKS
            ================================ */}
            <div className="flex items-center gap-4 border-r border-cream-300 pr-6">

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

              {/* ==========================================
                  ADMIN LINKS
              =========================================== */}
              {isAdmin && (
                <div className="flex items-center gap-2">

                  {/* Admin Dashboard */}
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 text-[10px] tracking-widest uppercase bg-dark-800 text-gold-400 px-2.5 py-1.5 hover:bg-gold-600 hover:text-cream-100 transition-colors"
                  >
                    <Settings size={12} />
                    <span>ADMIN</span>
                  </Link>

                  {/* Suppliers */}
                  <Link
                    href="/suppliers"
                    className="inline-flex items-center gap-1.5 text-[10px] tracking-widest uppercase bg-dark-800 text-gold-400 px-2.5 py-1.5 hover:bg-gold-600 hover:text-cream-100 transition-colors"
                  >
                    <Building2 size={12} />
                    <span>SUPPLIERS</span>
                  </Link>

                </div>
              )}

              {/* ==========================================
                  ACCOUNT
              =========================================== */}
              <Link
                href={user ? '/account' : '/auth/login'}
                className="text-dark-700 hover:text-gold-500 transition-colors"
                aria-label={user ? 'Account' : 'Login'}
              >
                <User size={18} />
              </Link>

              {/* ==========================================
                  CART
              =========================================== */}
              <button
                type="button"
                onClick={openCart}
                className="relative text-dark-700 hover:text-gold-500 transition-colors"
                aria-label="Shopping cart"
              >
                <ShoppingBag size={18} />

                {totalItems() > 0 && (
                  <span className="absolute -top-2 -left-2 bg-gold-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {totalItems()}
                  </span>
                )}
              </button>

            </div>
          </div>

          {/* =================================================
              MOBILE MENU BUTTON
          ================================================= */}
          <button
            type="button"
            className="md:hidden text-dark-700"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X size={24} />
            ) : (
              <Menu size={24} />
            )}
          </button>

        </div>
      </div>

      {/* =====================================================
          MOBILE MENU
      ====================================================== */}
      {mobileOpen && (
        <div className="md:hidden bg-cream-50 border-t border-cream-200 px-6 py-4">

          {/* ===============================
              CATEGORY LINKS
          ================================ */}
          <div className="space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-dark-700 text-sm tracking-widest uppercase py-2 border-b border-cream-100"
                onClick={closeMobileMenu}
              >
                {link.labelAr} / {link.labelEn}
              </Link>
            ))}
          </div>

          {/* ===============================
              MOBILE ACTIONS
          ================================ */}
          <div className="flex gap-4 pt-4 flex-wrap">

            {/* Cart */}
            <button
              type="button"
              onClick={handleMobileCart}
              className="flex items-center gap-2 text-sm text-dark-700"
            >
              <ShoppingBag size={16} />

              <span>
                السلة
                {totalItems() > 0 && ` (${totalItems()})`}
              </span>
            </button>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 text-sm text-dark-700"
            >
              <Heart size={16} />

              <span>
                المفضلة
                {wishlistCount > 0 && ` (${wishlistCount})`}
              </span>
            </Link>

            {/* Search */}
            <Link
              href="/search"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 text-sm text-dark-700"
            >
              <Search size={16} />

              <span>بحث</span>
            </Link>

            {/* ==========================================
                ADMIN + SUPPLIERS
            =========================================== */}
            {isAdmin && (
              <div className="w-full flex flex-col gap-2 pt-2 border-t border-cream-200">

                {/* Admin */}
                <Link
                  href="/admin"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 text-sm font-bold text-gold-600 py-2"
                >
                  <Settings size={16} />

                  <span>
                    لوحة التحكم
                  </span>
                </Link>

                {/* Suppliers */}
                <Link
                  href="/suppliers"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 text-sm font-bold text-gold-600 py-2"
                >
                  <Building2 size={16} />

                  <span>
                    Suppliers
                  </span>
                </Link>

              </div>
            )}

            {/* ==========================================
                ACCOUNT / LOGIN
            =========================================== */}
            <Link
              href={user ? '/account' : '/auth/login'}
              onClick={closeMobileMenu}
              className="flex items-center gap-2 text-sm text-dark-700"
            >
              <User size={16} />

              <span>
                {user ? user.name : 'تسجيل دخول'}
              </span>
            </Link>

          </div>
        </div>
      )}
    </nav>
  );
}