import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, User, Mail, Shield, ShieldCheck, Calendar, LogOut, Cpu, Award, Play, Edit2, Check } from 'lucide-react';
import { Show } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignOut: () => void;
  favorites: string[];
  shows: Show[];
  onShowClick: (show: Show) => void;
  onUserUpdate?: () => void;
}

export default function UserProfileModal({ 
  isOpen, 
  onClose, 
  onSignOut, 
  favorites, 
  shows, 
  onShowClick,
  onUserUpdate
}: UserProfileModalProps) {
  
  const [user, setUser] = useState<any>(null);
  const [isEditingMac, setIsEditingMac] = useState(false);
  const [macInput, setMacInput] = useState('');

  // Reload user session state when modal opens
  useEffect(() => {
    if (isOpen) {
      try {
        const saved = localStorage.getItem('almalaki_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          setUser(parsed);
          setMacInput(parsed.macAddress || '');
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [isOpen]);

  if (!isOpen || !user) return null;

  // Determine status details
  const isGuest = user.isGuest === true;
  const isAdmin = user.isAdmin === true || user.email === 'admin@almalaki.com' || user.email === 'abdulhamid@admin.com';
  
  const getStatusText = () => {
    if (isAdmin) return 'مدير النظام (أدمن)';
    if (isGuest) return 'زائر مجاني (محدود)';
    return 'عضو ملكي نشط (بريميوم)';
  };

  const getStatusColor = () => {
    if (isAdmin) return 'from-red-500 to-rose-600 text-red-100 border-red-500/30';
    if (isGuest) return 'from-amber-500 to-orange-600 text-amber-100 border-amber-500/30';
    return 'from-emerald-500 to-teal-600 text-emerald-100 border-emerald-500/30';
  };

  const getStatusBadge = () => {
    if (isAdmin) return '👑 مدير عام';
    if (isGuest) return '🆓 زائر تجريبي';
    return '👑 VIP الملكي';
  };

  const formatLoginTime = (isoString?: string) => {
    if (!isoString) return 'الآن';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' }) + ' - ' + date.toLocaleDateString('ar-YE');
    } catch (e) {
      return 'نشط حالياً';
    }
  };

  const handleSaveMac = () => {
    if (!user) return;
    const updatedUser = { ...user, macAddress: macInput.trim() };
    
    // 1. Update current session
    localStorage.setItem('almalaki_user', JSON.stringify(updatedUser));
    
    // 2. Update registration record
    try {
      const localUsersStr = localStorage.getItem('almalaki_registered_users');
      const localUsers = localUsersStr ? JSON.parse(localUsersStr) : {};
      const key = user.email.toLowerCase().trim();
      
      // Update with either email format
      localUsers[key] = {
        ...(localUsers[key] || {}),
        ...updatedUser
      };
      
      localStorage.setItem('almalaki_registered_users', JSON.stringify(localUsers));
    } catch (e) {
      console.error('Error updating mac address in registry:', e);
    }

    setUser(updatedUser);
    setIsEditingMac(false);
    if (onUserUpdate) {
      onUserUpdate();
    }
  };

  // Get favorite shows details
  const favoriteShows = shows.filter(s => favorites.includes(s.id));

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md" dir="rtl">
      {/* Overlay click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 30 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="relative w-full max-w-[360px] sm:max-w-md bg-slate-900/90 border border-white/10 rounded-2xl sm:rounded-[32px] overflow-hidden shadow-[0_20px_50px_rgba(59,130,246,0.3)] backdrop-blur-2xl p-4 sm:p-6 md:p-8 text-right z-10"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-950/60 hover:bg-red-600/20 border border-white/5 hover:border-red-500/30 text-gray-400 hover:text-red-400 transition-all cursor-pointer"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Ambient Top Glow */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center mt-2 mb-4">
          <div className="relative group mb-3">
            {/* Outer Glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full blur-md opacity-75 group-hover:opacity-100 transition duration-1000" />
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 bg-slate-950 border border-white/10 rounded-full flex items-center justify-center text-blue-400">
              <User className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            {/* Status symbol */}
            <div className={`absolute bottom-0 right-0 p-1 rounded-full bg-gradient-to-r ${getStatusColor()} border border-white/20 shadow-lg`}>
              {isAdmin ? <ShieldCheck className="w-3 h-3" /> : <Award className="w-3 h-3" />}
            </div>
          </div>

          <h2 className="text-base sm:text-lg md:text-xl font-black text-white">{user.username || 'عضو الملكي'}</h2>
          <span className="text-[10px] sm:text-xs text-blue-400 font-extrabold mt-1.5 flex items-center gap-1 bg-blue-500/10 px-3 py-0.5 rounded-full border border-blue-500/10 animate-fade-in">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping" />
            {getStatusText()}
          </span>
        </div>

        {/* User details cards */}
        <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
          
          {/* Email Card */}
          <div className="p-3 bg-slate-950/60 border border-white/5 rounded-xl flex items-center gap-3 hover:border-white/10 transition-colors">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-500/10 rounded-lg sm:rounded-xl flex items-center justify-center text-blue-400 shrink-0">
              <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[9px] sm:text-[10px] text-gray-500 font-bold block">البريد الإلكتروني</span>
              <span className="text-xs sm:text-sm text-gray-200 font-semibold truncate block">{user.email || 'غير متوفر'}</span>
            </div>
          </div>

          {/* Account Status Card */}
          <div className="p-3 bg-slate-950/60 border border-white/5 rounded-xl flex items-center gap-3 hover:border-white/10 transition-colors">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-500/10 rounded-lg sm:rounded-xl flex items-center justify-center text-emerald-400 shrink-0">
              <Shield className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[9px] sm:text-[10px] text-gray-500 font-bold block">حالة العضوية والاشتراك</span>
              <span className="text-xs sm:text-sm font-black text-emerald-400 block flex items-center gap-1">
                {getStatusBadge()}
                <span className="text-[10px] sm:text-xs text-emerald-500/80 font-bold">• فعال</span>
              </span>
            </div>
          </div>

          {/* MAC Address (Editable) */}
          <div className="p-3 bg-slate-950/60 border border-white/5 rounded-xl flex items-center gap-3 hover:border-white/10 transition-colors">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-500/10 rounded-lg sm:rounded-xl flex items-center justify-center text-purple-400 shrink-0">
              <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[9px] sm:text-[10px] text-gray-500 font-bold block">عنوان الجهاز MAC Address</span>
              {isEditingMac ? (
                <div className="flex items-center gap-1.5 mt-1">
                  <input 
                    type="text" 
                    value={macInput}
                    onChange={(e) => setMacInput(e.target.value)}
                    placeholder="FF:FF:FF:FF:FF:FF"
                    className="bg-slate-900 border border-blue-500/40 text-[10px] rounded px-2 py-1 text-white font-mono outline-none w-full"
                  />
                  <button 
                    onClick={handleSaveMac}
                    className="p-1 bg-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-500/30 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => {
                      setMacInput(user.macAddress || '');
                      setIsEditingMac(false);
                    }}
                    className="p-1 bg-rose-500/20 text-rose-400 rounded hover:bg-rose-500/30 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] sm:text-xs text-gray-300 font-mono font-semibold block truncate">
                    {user.macAddress || 'لم يتم ربط جهاز بعد'}
                  </span>
                  <button 
                    onClick={() => setIsEditingMac(true)}
                    className="p-1 text-blue-400 hover:bg-blue-500/10 rounded cursor-pointer"
                    title="تعديل الماك أدرس"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Login Time Card */}
          <div className="p-3 bg-slate-950/60 border border-white/5 rounded-xl flex items-center gap-3 hover:border-white/10 transition-colors">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-cyan-500/10 rounded-lg sm:rounded-xl flex items-center justify-center text-cyan-400 shrink-0">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[9px] sm:text-[10px] text-gray-500 font-bold block">تاريخ ووقت الدخول الحالي</span>
              <span className="text-[10px] sm:text-xs text-gray-300 font-semibold block">{formatLoginTime(user.loginTime)}</span>
            </div>
          </div>

        </div>

        {/* Favorites section */}
        <div className="mt-5 mb-5 text-right">
          <h3 className="text-xs font-black text-gray-400 mb-2.5 flex items-center gap-1.5 border-b border-white/5 pb-2">
            <span>⭐ مفضلاتي الفنية ({favoriteShows.length})</span>
          </h3>
          
          {favoriteShows.length === 0 ? (
            <div className="text-center py-4 bg-slate-950/45 rounded-xl border border-white/5">
              <p className="text-[10px] text-gray-500 font-bold">لم تقم بإضافة أي أعمال للمفضلة بعد.</p>
              <p className="text-[9px] text-gray-600 mt-0.5">تصفح المسلسلات واضغط على النجمة لإضافتها هنا.</p>
            </div>
          ) : (
            <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {favoriteShows.map((show) => (
                <div 
                  key={show.id}
                  onClick={() => {
                    onShowClick(show);
                    onClose();
                  }}
                  className="p-2 bg-slate-950/60 border border-white/5 hover:border-blue-500/30 rounded-xl flex items-center gap-2.5 cursor-pointer hover:bg-slate-950 transition-all duration-300 group"
                >
                  <img 
                    src={show.image} 
                    alt={show.title}
                    referrerPolicy="no-referrer"
                    className="w-8 h-10 object-cover rounded bg-gray-800 shrink-0" 
                  />
                  <div className="flex-1 min-w-0 text-right">
                    <span className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors block truncate">{show.title}</span>
                    <span className="text-[9px] text-gray-500 font-semibold block truncate mt-0.5">{show.category} • {show.type}</span>
                  </div>
                  <div className="w-6 h-6 bg-blue-500/10 group-hover:bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center shrink-0 transition-colors">
                    <Play className="w-3 h-3 fill-current" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sign Out Actions */}
        <div className="flex gap-2.5 pt-2 border-t border-white/5">
          <button
            onClick={onClose}
            className="w-1/3 py-2.5 bg-gray-950 border border-white/5 hover:border-white/10 text-xs text-gray-400 hover:text-white font-bold rounded-xl transition-all cursor-pointer"
          >
            إلغاء
          </button>
          
          <button
            onClick={onSignOut}
            className="w-2/3 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-red-600/20 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 border border-red-500/20"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>

      </motion.div>
    </div>
  );
}
