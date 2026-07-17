import React, { useState, useEffect } from 'react';
import { ArrowRight, Lock, User, Eye, EyeOff, Mail, Laptop, Sparkles, Check, AlertCircle, LogIn, UserPlus, CloudRain, Snowflake, RefreshCw, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ref, set, get, child } from 'firebase/database';
import { db } from '../firebase';

interface LoginProps {
  onLogin: (isAdmin: boolean) => void;
  onBack?: () => void;
}

export default function Login({ onLogin, onBack }: LoginProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  
  // Weather backgrounds: 'rain' | 'snow' | 'stars'
  const [weather, setWeather] = useState<'rain' | 'snow' | 'stars'>('snow');
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginMac, setLoginMac] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  // Signup Form States
  const [signupUsername, setSignupUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirm, setShowSignupConfirm] = useState(false);
  
  // General UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Generated Weather Particles
  const [particles, setParticles] = useState<{ id: number; left: string; delay: string; duration: string; size?: string }[]>([]);

  useEffect(() => {
    // Generate 35 particles with random offsets
    const count = weather === 'stars' ? 50 : 30;
    const generated = Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 6}s`,
      duration: weather === 'rain' ? `${0.8 + Math.random() * 0.8}s` : `${3 + Math.random() * 5}s`,
      size: weather === 'stars' ? `${1 + Math.random() * 2.5}px` : undefined
    }));
    setParticles(generated);
  }, [weather]);

  // Handle Free Entry (دخول مجاني كزائر)
  const handleFreeEntry = () => {
    setLoading(true);
    setTimeout(() => {
      const guestSession = {
        email: 'guest@almalaki.com',
        username: 'زائر مجاني',
        isGuest: true,
        isAdmin: false,
        loginTime: new Date().toISOString()
      };
      localStorage.setItem('almalaki_user', JSON.stringify(guestSession));
      setLoading(false);
      onLogin(false); // standard user
    }, 1000);
  };

  // Handle Login Submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const emailTrimmed = loginEmail.trim();
    const passwordTrimmed = loginPassword.trim();

    // 1. Direct Admin Credential Checks (both traditional and new formats)
    if (
      (emailTrimmed === 'abdulhamid@admin.com' && passwordTrimmed === 'admin') ||
      (emailTrimmed === 'admin' && passwordTrimmed === 'admin') ||
      (emailTrimmed === 'admin123' && passwordTrimmed === 'admin123') ||
      (emailTrimmed === 'admin@almalaki.com' && passwordTrimmed === 'admin123')
    ) {
      const adminSession = {
        email: emailTrimmed === 'admin' ? 'abdulhamid@admin.com' : emailTrimmed,
        username: 'أبو عبد الحميد المدير العام',
        isGuest: false,
        isAdmin: true,
        loginTime: new Date().toISOString()
      };
      if (rememberMe) {
        localStorage.setItem('almalaki_user', JSON.stringify(adminSession));
      }
      setSuccess('مرحباً بك يا مدير! جاري الدخول للوحة التحكم...');
      setTimeout(() => {
        setLoading(false);
        onLogin(true); // admin page
      }, 1200);
      return;
    }

    // 2. Standard User Authentication with Firebase or Local Fallback
    try {
      let userData: any = null;
      const emailSafe = emailTrimmed.replace(/\./g, '_');

      // Fast timeout helper
      const withTimeout = async <T,>(promise: Promise<T>, timeoutMs = 1500): Promise<T> => {
        return Promise.race([
          promise,
          new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs))
        ]);
      };

      // Try Firebase first with a fast 1500ms timeout
      try {
        const dbRef = ref(db);
        const snapshot = await withTimeout(get(child(dbRef, `users/${emailSafe}`)), 1500);
        if (snapshot.exists()) {
          userData = snapshot.val();
        }
      } catch (fbErr) {
        console.warn('Firebase query timed out or failed, falling back to local database.', fbErr);
      }

      // If not found in Firebase or Firebase failed/timed out, look in local storage
      if (!userData) {
        const localUsersStr = localStorage.getItem('almalaki_registered_users');
        const localUsers = localUsersStr ? JSON.parse(localUsersStr) : {};
        userData = localUsers[emailTrimmed.toLowerCase().trim()] || localUsers[emailSafe] || localUsers[emailTrimmed];
      }

      if (userData) {
        if (userData.password === passwordTrimmed) {
          const userSession = {
            email: userData.email,
            username: userData.username,
            macAddress: loginMac || userData.macAddress || '',
            isGuest: false,
            isAdmin: userData.isAdmin === true || userData.email === 'admin@almalaki.com' || userData.email === 'abdulhamid@admin.com',
            loginTime: new Date().toISOString()
          };

          if (rememberMe) {
            localStorage.setItem('almalaki_user', JSON.stringify(userSession));
          }

          setSuccess(`تم تسجيل الدخول بنجاح! أهلاً بك ${userData.username}`);
          setTimeout(() => {
            setLoading(false);
            onLogin(userSession.isAdmin); // Redirect correctly
          }, 1000);
        } else {
          setError('كلمة المرور غير صحيحة!');
          setLoading(false);
        }
      } else {
        setError('الحساب غير موجود! يرجى إنشاء حساب أولاً.');
        setLoading(false);
      }
    } catch (err: any) {
      console.error(err);
      setError('حدث خطأ في الاتصال بقاعدة البيانات. جرب الدخول المجاني!');
      setLoading(false);
    }
  };

  // Handle Registration Submission
  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!signupUsername.trim()) {
      setError('يرجى كتابة اسم المستخدم');
      return;
    }
    if (!signupEmail.trim() || !signupEmail.includes('@')) {
      setError('يرجى إدخال بريد إلكتروني صالح');
      return;
    }
    if (signupPassword.length < 6) {
      setError('يجب أن تكون كلمة المرور 6 أحرف على الأقل');
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setError('كلمتا المرور غير متطابقتين!');
      return;
    }
    if (!agreeTerms) {
      setError('يرجى الموافقة على الشروط والأحكام أولاً');
      return;
    }

    setLoading(true);

    const emailSafe = signupEmail.trim().replace(/\./g, '_');
    const newUser = {
      username: signupUsername.trim(),
      email: signupEmail.trim(),
      password: signupPassword.trim(),
      macAddress: '',
      isAdmin: false,
      isGuest: false,
      createdAt: new Date().toISOString()
    };

    // Fast timeout helper
    const withTimeout = async <T,>(promise: Promise<T>, timeoutMs = 1500): Promise<T> => {
      return Promise.race([
        promise,
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs))
      ]);
    };

    // 1. Always save locally first so we have the user instantly
    try {
      const localUsersStr = localStorage.getItem('almalaki_registered_users');
      const localUsers = localUsersStr ? JSON.parse(localUsersStr) : {};
      
      if (localUsers[signupEmail.toLowerCase().trim()] || localUsers[emailSafe]) {
        setError('هذا البريد الإلكتروني مسجل لدينا بالفعل!');
        setLoading(false);
        return;
      }

      localUsers[signupEmail.toLowerCase().trim()] = newUser;
      localStorage.setItem('almalaki_registered_users', JSON.stringify(localUsers));
    } catch (e) {
      console.error('Error saving local fallback user:', e);
    }

    // 2. Try to sync to Firebase in the background
    try {
      const userRef = ref(db, `users/${emailSafe}`);
      await withTimeout(set(userRef, newUser), 1500);
      console.log('Successfully synced new user to Firebase!');
    } catch (fbErr) {
      console.warn('Could not sync new user to Firebase (timeout/offline), saved locally instead.', fbErr);
    }

    // 3. Save active session
    const userSession = {
      email: newUser.email,
      username: newUser.username,
      isGuest: false,
      isAdmin: false,
      loginTime: new Date().toISOString()
    };
    localStorage.setItem('almalaki_user', JSON.stringify(userSession));

    setSuccess('تم تسجيل الحساب الجديد بنجاح! جاري الدخول...');
    setTimeout(() => {
      setLoading(false);
      onLogin(false); // redirect to user home
    }, 1200);
  };

  // Handle Social Mock Login
  const handleSocialLogin = (platform: string) => {
    setLoading(true);
    setSuccess(`جاري الاتصال بـ ${platform}...`);
    setTimeout(() => {
      const socialSession = {
        email: `${platform.toLowerCase()}@almalaki.com`,
        username: `${platform} User`,
        isGuest: false,
        isAdmin: false,
        loginTime: new Date().toISOString()
      };
      localStorage.setItem('almalaki_user', JSON.stringify(socialSession));
      setSuccess(`مرحباً بك! تم الدخول بنجاح عبر حساب ${platform}`);
      setTimeout(() => {
        setLoading(false);
        onLogin(false);
      }, 1000);
    }, 1200);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center animate-gradient-bg text-white font-sans relative overflow-hidden px-4 py-8" dir="rtl">
      
      {/* Weather Selector Widget */}
      <div className="absolute top-4 left-4 z-40 bg-slate-900/80 border border-white/10 p-2.5 rounded-2xl flex items-center gap-2 backdrop-blur-md">
        <button 
          onClick={() => setWeather('snow')} 
          className={`p-2 rounded-xl transition-all cursor-pointer ${weather === 'snow' ? 'bg-[#FF5733] text-white' : 'text-gray-400 hover:text-white'}`}
          title="تساقط الثلوج"
        >
          <Snowflake className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setWeather('rain')} 
          className={`p-2 rounded-xl transition-all cursor-pointer ${weather === 'rain' ? 'bg-[#FF5733] text-white' : 'text-gray-400 hover:text-white'}`}
          title="أجواء ممطرة"
        >
          <CloudRain className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setWeather('stars')} 
          className={`p-2 rounded-xl transition-all cursor-pointer ${weather === 'stars' ? 'bg-[#FF5733] text-white' : 'text-gray-400 hover:text-white'}`}
          title="فضاء مرصع بالنجوم"
        >
          <Star className="w-5 h-5" />
        </button>
      </div>

      {/* Weather Raindrops/Snowflakes Render Container */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {weather === 'rain' && particles.map((p) => (
          <div 
            key={p.id} 
            className="rain-drop" 
            style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }} 
          />
        ))}
        {weather === 'snow' && particles.map((p) => (
          <div 
            key={p.id} 
            className="snow-flake" 
            style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }} 
          />
        ))}
        {weather === 'stars' && particles.map((p) => (
          <div 
            key={p.id} 
            className="absolute rounded-full bg-white opacity-40 animate-pulse pointer-events-none" 
            style={{ 
              left: p.left, 
              top: `${Math.random() * 100}%`,
              width: p.size, 
              height: p.size,
              animationDelay: p.delay, 
              animationDuration: `${2 + Math.random() * 4}s` 
            }} 
          />
        ))}
      </div>

      {/* Floating Ambient Glass Bubbles */}
      <div className="bubble w-12 h-12 top-[10%] left-[8%]" style={{ animationDelay: '0s' }}></div>
      <div className="bubble w-16 h-16 top-[30%] right-[10%]" style={{ animationDelay: '2s' }}></div>
      <div className="bubble w-20 h-20 bottom-[15%] left-[12%]" style={{ animationDelay: '4s' }}></div>
      <div className="bubble w-10 h-10 bottom-[45%] right-[8%]" style={{ animationDelay: '1s' }}></div>
      <div className="bubble w-14 h-14 top-[55%] left-[45%]" style={{ animationDelay: '3s' }}></div>

      {/* Optional Back Button (if state allows returning) */}
      {onBack && (
        <button 
          onClick={onBack} 
          className="absolute top-6 right-6 z-40 flex items-center gap-2 bg-slate-900/80 border border-white/10 px-4 py-2.5 rounded-2xl text-gray-300 hover:text-white hover:border-[#FF5733]/50 transition-all cursor-pointer backdrop-blur-md"
        >
          <ArrowRight className="w-5 h-5" />
          <span className="font-bold text-sm">الرئيسية</span>
        </button>
      )}

      {/* Main Glassmorphic Card Housing the Forms */}
      <div className="relative w-full max-w-[420px] bg-slate-950/65 border border-white/15 rounded-[36px] shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-2xl z-10 overflow-hidden flex flex-col items-center p-6 md:p-8">
        
        {/* Glow Top Accent Light */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-[#FF5733] to-transparent blur-[2px]" />

        {/* Dynamic Glowing Aura behind Logo */}
        <div className="absolute top-10 w-32 h-32 bg-[#FF5733]/10 rounded-full blur-[40px] pointer-events-none" />

        {/* App Title / Logo */}
        <div className="text-center pt-4 pb-2 relative z-10">
          <h1 className="text-4xl md:text-5xl font-pacifico text-white tracking-wide select-none">
            أستراحة الأمير
          </h1>
          <p className="text-[10px] text-[#FF5733] font-extrabold tracking-[0.2em] uppercase mt-1.5 flex items-center justify-center gap-1">
            <span>•</span> بوابتـك المميـزة للترفيه والمشاهدة <span>•</span>
          </p>
        </div>

        {/* Dynamic Status Notification Messages */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="w-full bg-red-600/15 border border-red-500/30 text-red-300 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold my-4"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="w-full bg-emerald-600/15 border border-emerald-500/30 text-emerald-300 p-3.5 rounded-2xl flex items-center gap-2.5 text-xs font-bold my-4"
            >
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{success}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Segmented Tab Bar Switcher */}
        <div className="w-full bg-slate-900/95 border border-white/5 p-1 rounded-full flex gap-1 mb-6 relative z-10">
          <button
            onClick={() => { setActiveTab('login'); setError(''); setSuccess(''); }}
            className={`w-1/2 py-3 rounded-full text-center font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'login' 
                ? 'bg-[#FF5733] text-white shadow-lg shadow-[#FF5733]/25 scale-[1.02]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>تسجيل الدخول</span>
          </button>
          
          <button
            onClick={() => { setActiveTab('signup'); setError(''); setSuccess(''); }}
            className={`w-1/2 py-3 rounded-full text-center font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'signup' 
                ? 'bg-[#FF5733] text-white shadow-lg shadow-[#FF5733]/25 scale-[1.02]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>إنشاء حساب</span>
          </button>
        </div>

        {/* Sliding Card Forms */}
        <div className="w-full relative z-10">
          
          {/* LOGIN VIEW */}
          {activeTab === 'login' && (
            <motion.form 
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleLoginSubmit} 
              className="space-y-4"
            >
              {/* Email Input */}
              <div className="relative group/input">
                <span className="absolute inset-y-0 right-4 flex items-center text-gray-500 group-focus-within/input:text-[#FF5733] transition-colors">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="البريد الإلكتروني أو اسم المستخدم"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pr-12 pl-4 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl focus:border-[#FF5733] focus:bg-slate-950 text-white text-sm transition-all outline-none text-right placeholder-gray-500"
                  required
                  disabled={loading}
                />
              </div>

              {/* Password Input */}
              <div className="relative group/input">
                <span className="absolute inset-y-0 right-4 flex items-center text-gray-500 group-focus-within/input:text-[#FF5733] transition-colors">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  placeholder="كلمة المرور"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pr-12 pl-12 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl focus:border-[#FF5733] focus:bg-slate-950 text-white text-sm transition-all outline-none text-right placeholder-gray-500"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute inset-y-0 left-4 flex items-center text-gray-500 hover:text-white transition-colors cursor-pointer"
                >
                  {showLoginPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* MAC Address Input */}
              <div className="relative group/input">
                <span className="absolute inset-y-0 right-4 flex items-center text-gray-500 group-focus-within/input:text-[#FF5733] transition-colors">
                  <Laptop className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="عنوان الماك MAC Address (اختياري)"
                  value={loginMac}
                  onChange={(e) => setLoginMac(e.target.value)}
                  className="w-full pr-12 pl-4 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl focus:border-[#FF5733] focus:bg-slate-950 text-white text-sm transition-all outline-none text-right placeholder-gray-500 font-mono"
                  disabled={loading}
                />
              </div>

              {/* Checkbox and Forgot pass */}
              <div className="flex justify-between items-center text-xs px-1 select-none">
                <label className="flex items-center gap-2 cursor-pointer text-gray-400 hover:text-gray-200 transition-colors">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-700 bg-slate-950 text-[#FF5733] focus:ring-[#FF5733]"
                  />
                  <span>تذكرني</span>
                </label>
                <button 
                  type="button"
                  onClick={() => setError('يرجى مراسلة الدعم الفني لأستراحة الأمير لتغيير كلمة المرور الخاصة بك.')}
                  className="text-gray-400 hover:text-[#FF5733] transition-colors font-semibold"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>

              {/* Submission actions */}
              <div className="pt-2 space-y-3.5">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-[#FF5733] to-[#E04E2B] hover:from-[#E04E2B] hover:to-[#FF5733] disabled:opacity-50 text-white font-extrabold rounded-2xl transition-all duration-300 shadow-lg shadow-[#FF5733]/20 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <LogIn className="w-5 h-5" />
                      <span>تسجيل الدخول الآمن</span>
                    </>
                  )}
                </button>

                {/* GORGEOUS FREE ACCESS BUTTON (دخول مجاني) */}
                <button 
                  type="button"
                  onClick={handleFreeEntry}
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-extrabold rounded-2xl transition-all duration-300 shadow-xl shadow-teal-500/20 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2.5 border border-emerald-400/30 relative overflow-hidden group"
                >
                  {/* Glowing hover light */}
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Sparkles className="w-5 h-5 text-emerald-300 animate-pulse" />
                  <span className="tracking-wide">🚀 دخول مجاني سريع كـ زائر</span>
                </button>
              </div>
            </motion.form>
          )}

          {/* SIGNUP VIEW */}
          {activeTab === 'signup' && (
            <motion.form 
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleSignupSubmit} 
              className="space-y-4"
            >
              {/* Name Input */}
              <div className="relative group/input">
                <span className="absolute inset-y-0 right-4 flex items-center text-gray-500 group-focus-within/input:text-[#FF5733] transition-colors">
                  <User className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="اسم المستخدم"
                  value={signupUsername}
                  onChange={(e) => setSignupUsername(e.target.value)}
                  className="w-full pr-12 pl-4 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl focus:border-[#FF5733] focus:bg-slate-950 text-white text-sm transition-all outline-none text-right placeholder-gray-500"
                  required
                  disabled={loading}
                />
              </div>

              {/* Email Input */}
              <div className="relative group/input">
                <span className="absolute inset-y-0 right-4 flex items-center text-gray-500 group-focus-within/input:text-[#FF5733] transition-colors">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  placeholder="البريد الإلكتروني"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="w-full pr-12 pl-4 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl focus:border-[#FF5733] focus:bg-slate-950 text-white text-sm transition-all outline-none text-right placeholder-gray-500"
                  required
                  disabled={loading}
                />
              </div>

              {/* Password Input */}
              <div className="relative group/input">
                <span className="absolute inset-y-0 right-4 flex items-center text-gray-500 group-focus-within/input:text-[#FF5733] transition-colors">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type={showSignupPassword ? 'text' : 'password'}
                  placeholder="كلمة المرور (6 أحرف فأكثر)"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="w-full pr-12 pl-12 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl focus:border-[#FF5733] focus:bg-slate-950 text-white text-sm transition-all outline-none text-right placeholder-gray-500"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowSignupPassword(!showSignupPassword)}
                  className="absolute inset-y-0 left-4 flex items-center text-gray-500 hover:text-white transition-colors cursor-pointer"
                >
                  {showSignupPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* Confirm Password */}
              <div className="relative group/input">
                <span className="absolute inset-y-0 right-4 flex items-center text-gray-500 group-focus-within/input:text-[#FF5733] transition-colors">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type={showSignupConfirm ? 'text' : 'password'}
                  placeholder="تأكيد كلمة المرور"
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  className="w-full pr-12 pl-12 py-3.5 bg-slate-950/70 border border-white/10 rounded-2xl focus:border-[#FF5733] focus:bg-slate-950 text-white text-sm transition-all outline-none text-right placeholder-gray-500"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowSignupConfirm(!showSignupConfirm)}
                  className="absolute inset-y-0 left-4 flex items-center text-gray-500 hover:text-white transition-colors cursor-pointer"
                >
                  {showSignupConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-200 transition-colors cursor-pointer select-none px-1">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-700 bg-slate-950 text-[#FF5733] focus:ring-[#FF5733]"
                />
                <span>أوافق بالكامل على الشروط وسياسة الاستخدام لأستراحة الأمير</span>
              </label>

              {/* Submit Sign Up */}
              <div className="pt-2">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-[#FF5733] to-[#E04E2B] hover:from-[#E04E2B] hover:to-[#FF5733] disabled:opacity-50 text-white font-extrabold rounded-2xl transition-all duration-300 shadow-lg shadow-[#FF5733]/20 active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      <span>إنشاء حساب جديد</span>
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}

        </div>

        {/* Social Authentication Row */}
        <div className="w-full mt-6 text-center border-t border-white/5 pt-5 relative z-10">
          <p className="text-xs text-gray-400 font-bold mb-3.5">أو الدخول المباشر السريع عبر:</p>
          <div className="flex justify-center gap-3">
            <button 
              onClick={() => handleSocialLogin('Google')}
              className="w-12 h-12 bg-slate-900 border border-white/5 hover:border-red-500/20 rounded-2xl flex items-center justify-center shadow-lg hover:shadow-red-500/5 cursor-pointer transition-all hover:scale-105 active:scale-95 text-red-400 text-lg font-bold"
              title="Google"
            >
              G
            </button>
            <button 
              onClick={() => handleSocialLogin('Facebook')}
              className="w-12 h-12 bg-slate-900 border border-white/5 hover:border-blue-600/20 rounded-2xl flex items-center justify-center shadow-lg hover:shadow-blue-600/5 cursor-pointer transition-all hover:scale-105 active:scale-95 text-blue-500 text-lg font-bold"
              title="Facebook"
            >
              F
            </button>
            <button 
              onClick={() => handleSocialLogin('X_Twitter')}
              className="w-12 h-12 bg-slate-900 border border-white/5 hover:border-cyan-400/20 rounded-2xl flex items-center justify-center shadow-lg hover:shadow-cyan-400/5 cursor-pointer transition-all hover:scale-105 active:scale-95 text-white text-lg font-bold"
              title="X / Twitter"
            >
              X
            </button>
          </div>
        </div>

      </div>

      {/* Footer copyright */}
      <p className="text-[10px] text-gray-500 font-bold mt-6 relative z-10 select-none">
        جميع الحقوق محفوظة © أستراحة الأمير TV 2026
      </p>
    </div>
  );
}

