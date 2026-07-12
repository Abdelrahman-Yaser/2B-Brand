import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-white py-16 border-t border-cream-200">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <p className="font-display text-2xl text-cream-100 tracking-[0.3em] mb-3">2B</p>
            <div className="gold-divider mb-4" />
            <p className="text-sm text-cream-600 leading-relaxed">
              ستايل راقي بأسعار تناسبك. كوتشي، تيشرتات، وبناطيل لكل الأوقات.
            </p>
          </div>

          {/* Men */}
          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-4">رجالي</h4>
            <ul className="space-y-2">
              {[
                { label: 'كوتشي رجالي', href: '/products?gender=men&type=sneakers' },
                { label: 'تيشرتات رجالي', href: '/products?gender=men&type=tshirt' },
                { label: 'بناطيل رجالي', href: '/products?gender=men&type=pants' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-cream-500 hover:text-gold-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Women */}
          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-4">حريمي</h4>
            <ul className="space-y-2">
              {[
                { label: 'كوتشي حريمي', href: '/products?gender=women&type=sneakers' },
                { label: 'تيشرتات حريمي', href: '/products?gender=women&type=tshirt' },
                { label: 'بناطيل حريمي', href: '/products?gender=women&type=pants' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-cream-500 hover:text-gold-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-xs tracking-[0.3em] uppercase text-gold-400 mb-4">مساعدة</h4>
            <ul className="space-y-2">
              {[
                { label: 'حسابي', href: '/account' },
                { label: 'طلباتي', href: '/account/orders' },
                { label: 'سياسة الإرجاع', href: '#' },
                { label: 'تواصل معنا', href: '#' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-cream-500 hover:text-gold-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="gold-divider mt-12 mb-8" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-cream-700">
          <p>© 2025  Fashion Store. جميع الحقوق محفوظة.</p>
          <p className="tracking-widest">توصيل مجاني فوق ٥٠٠ ج.م ✦ إرجاع خلال ١٤ يوم</p>
        </div>
      </div>
    </footer>
  );
}
