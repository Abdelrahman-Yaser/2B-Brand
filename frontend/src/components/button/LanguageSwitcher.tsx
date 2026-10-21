import { useRouter } from 'next/router';

export default function LanguageSwitcher() {
  const router = useRouter();

  const toggleLanguage = () => {
    // لو اللغة الحالية عربي، خليها إنجليزي، والعكس
    const nextLocale = router.locale === 'ar' ? 'en' : 'ar';
    
    // تغيير المسار مع الاحتفاظ بنفس الصفحة الحالية
    router.push(router.pathname, router.asPath, { locale: nextLocale });
  };

  return (
    <button
      onClick={toggleLanguage}
      className="
        flex 
        items-center 
        justify-center 
        px-3 
        py-1.5 
        text-sm 
        font-bold 
        text-dark-900 
        border 
        border-cream-300 
        hover:border-dark-900 
        transition-colors 
        rounded-md
      "
    >
      {/* عرض الكلمة عكس اللغة الحالية عشان يضغط عليها */}
      {router.locale === 'ar' ? 'EN' : 'ع'}
    </button>
  );
}