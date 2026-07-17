import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] border-t border-gray-800/80 py-12 pb-24 md:pb-12 text-center text-gray-500 text-xs">
      <div className="container mx-auto px-4 space-y-4">
        <div className="font-sans font-black text-xl text-white flex items-center justify-center gap-1.5 select-none" id="platform-logo-footer">
          <span className="font-extrabold text-white">أستراحة</span>
          <span className="bg-gradient-to-r from-amber-400 to-primary bg-clip-text text-transparent font-black">الأمير</span>
          <span className="bg-primary/20 text-primary border border-primary/35 text-[10px] px-1.5 py-0.5 rounded font-bold">نت</span>
        </div>
        <p className="max-w-md mx-auto text-gray-400 leading-relaxed">
          منصتكم المفضلة لمشاهدة وتصفح أرقى المسلسلات العربية، الخليجية، الهندية والمشاهد الرمضانية، بالإضافة لقنوات البث المباشر والإذاعات على مدار الساعة.
        </p>
        <div className="border-t border-gray-800/60 pt-6 mt-6">
          <p>© 2026 أستراحة الأمير نت - منصة المشاهدة العربية الاحترافية. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
