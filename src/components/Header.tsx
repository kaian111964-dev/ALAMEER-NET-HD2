import React, { useState } from 'react';
import { Search, Menu, X, User, LogIn, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onSearchClick: () => void;
  currentUser: { email: string; username?: string; isAdmin?: boolean } | null;
  onAuthClick: () => void;
  onLogout: () => void;
  onProfileClick: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  onSearchClick,
  currentUser,
  onAuthClick,
  onLogout,
  onProfileClick,
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'series', label: 'المسلسلات' },
    { id: 'movies', label: 'الأفلام' },
    { id: 'live', label: 'البث المباشر' },
    { id: 'radio', label: 'الراديو' },
    { id: 'favorites', label: 'المفضلة' },
  ];

  // Show admin link ONLY if the logged in user is admin (abdulhamid@admin.com)
  if (currentUser && (currentUser.email === 'abdulhamid@admin.com' || currentUser.isAdmin === true)) {
    navLinks.push({ id: 'admin', label: '🛠️ لوحة التحكم' });
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/90 backdrop-blur-md border-b border-gray-800">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          {/* Logo */}
          <div 
            onClick={() => setActiveTab('home')}
            className="font-sans font-black text-xl sm:text-2xl cursor-pointer transition-all duration-300 flex items-center gap-1.5 select-none hover:scale-[1.02]"
            id="platform-logo-desktop"
          >
            <span className="text-white font-extrabold tracking-tight">أستراحة</span>
            <span className="bg-gradient-to-r from-amber-400 to-primary bg-clip-text text-transparent font-black">الأمير</span>
            <span className="bg-primary/20 text-primary border border-primary/35 text-[11px] px-1.5 py-0.5 rounded font-bold select-none tracking-tight">نت</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 space-x-reverse">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === link.id
                    ? 'text-primary font-bold'
                    : 'text-gray-300 hover:text-primary'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-4 space-x-reverse">
            {/* Search Button */}
            <button
              onClick={onSearchClick}
              className="w-10 h-10 flex items-center justify-center text-white hover:text-primary bg-gray-800/40 hover:bg-gray-800/80 rounded-full transition-all duration-300 cursor-pointer"
              title="بحث"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Auth Button */}
            {currentUser ? (
              <div 
                onClick={onProfileClick}
                className="hidden md:flex items-center gap-3 bg-gray-800/60 hover:bg-gray-800/95 px-4 py-2 rounded-full border border-gray-700 cursor-pointer transition-all duration-300"
                title="الملف الشخصي والمفضلة"
              >
                <div className="w-6 h-6 rounded-full bg-[#FF5733] flex items-center justify-center text-xs text-white font-bold uppercase select-none">
                  {currentUser.email.slice(0, 1)}
                </div>
                <span className="text-xs text-gray-200 font-bold truncate max-w-[120px]" title={currentUser.email}>
                  {currentUser.username || currentUser.email.split('@')[0]}
                </span>
                <span className="text-[10px] text-[#FF5733] font-extrabold select-none shrink-0 bg-[#FF5733]/15 px-2 py-0.5 rounded-full border border-[#FF5733]/20">👤 ملفي</span>
              </div>
            ) : (
              <button
                onClick={onAuthClick}
                className="hidden md:flex items-center gap-2 bg-primary hover:bg-opacity-80 text-white px-5 py-2 rounded-md font-medium whitespace-nowrap transition-all duration-300 shadow-lg shadow-primary/20 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>تسجيل الدخول</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="w-10 h-10 flex items-center justify-center text-white hover:text-primary bg-gray-800/40 rounded-full md:hidden cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[100] md:hidden"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-[280px] bg-[#0F172A] border-l border-gray-800 z-[110] flex flex-col p-6 shadow-2xl md:hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <div className="font-sans font-black text-lg text-white flex items-center gap-1 select-none" id="platform-logo-mobile">
                  <span className="font-extrabold text-white">أستراحة</span>
                  <span className="bg-gradient-to-r from-amber-400 to-primary bg-clip-text text-transparent font-black">الأمير</span>
                  <span className="bg-primary/20 text-primary border border-primary/35 text-[10px] px-1 py-0.5 rounded font-bold">نت</span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white bg-gray-800/40 rounded-full cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Links */}
              <nav className="flex flex-col space-y-4">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => {
                      setActiveTab(link.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`text-right text-lg py-2 transition-colors cursor-pointer border-b border-gray-800/40 ${
                      activeTab === link.id
                        ? 'text-primary font-bold'
                        : 'text-gray-300 hover:text-primary'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
              </nav>

              {/* Mobile Auth Button */}
              <div className="mt-auto">
                {currentUser ? (
                  <div className="flex flex-col space-y-3 bg-gray-800/40 p-4 rounded-xl border border-gray-800">
                    <button
                      onClick={() => {
                        onProfileClick();
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 bg-slate-900 hover:bg-slate-850 p-2.5 rounded-lg border border-gray-700 cursor-pointer text-right transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-sm text-white font-bold uppercase shrink-0">
                        {currentUser.email.slice(0, 1)}
                      </div>
                      <div className="flex-grow min-w-0">
                        <span className="text-xs text-gray-200 font-bold block truncate">
                          {currentUser.username || currentUser.email.split('@')[0]}
                        </span>
                        <span className="text-[10px] text-gray-500 block truncate">
                          {currentUser.email}
                        </span>
                      </div>
                      <span className="text-xs text-amber-500 font-black shrink-0">⚙️ ملفي</span>
                    </button>
                    <button
                      onClick={() => {
                        onLogout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white py-2.5 rounded-md text-sm transition-all cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>تسجيل الخروج</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      onAuthClick();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-opacity-80 text-white py-3 rounded-md font-medium transition-all cursor-pointer"
                  >
                    <LogIn className="w-5 h-5" />
                    <span>تسجيل الدخول</span>
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
