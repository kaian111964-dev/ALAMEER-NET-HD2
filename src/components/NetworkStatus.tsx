import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi, AlertTriangle, X, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    // Default to true or check browser state if available
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });
  
  const [showNotification, setShowNotification] = useState<boolean>(false);
  const [hasBeenOffline, setHasBeenOffline] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowNotification(true);
      
      // Auto-hide the "Back Online" success toast after 4 seconds
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 4000);
      
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowNotification(true);
      setHasBeenOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check in case it's offline right away
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOnline(false);
      setShowNotification(true);
      setHasBeenOffline(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 z-[99999] pointer-events-none max-w-sm w-full" dir="rtl">
      <AnimatePresence>
        {showNotification && (
          <>
            {!isOnline ? (
              // Offline Alert
              <motion.div
                key="offline-alert"
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="pointer-events-auto bg-red-950/90 backdrop-blur-md border border-red-500/30 text-white rounded-2xl p-4 shadow-[0_10px_30px_rgba(239,68,68,0.2)] flex items-start gap-3.5"
              >
                <div className="p-2 bg-red-500/15 rounded-xl border border-red-500/30 text-red-400 mt-0.5 animate-pulse shrink-0">
                  <WifiOff className="w-5 h-5" />
                </div>
                <div className="flex-1 text-right">
                  <h4 className="text-xs sm:text-sm font-black text-red-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    انقطع الاتصال بالإنترنت ⚠️
                  </h4>
                  <p className="text-[11px] sm:text-xs text-gray-200 font-bold leading-relaxed mt-1">
                    يرجى التحقق من جودة اتصالك بالإنترنت لتفادي توقف أو انقطاع البث المباشر والأعمال الجارية.
                  </p>
                </div>
                <button 
                  onClick={() => setShowNotification(false)}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            ) : (
              // Online Alert (only show if they actually went offline before)
              hasBeenOffline && (
                <motion.div
                  key="online-alert"
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="pointer-events-auto bg-emerald-950/90 backdrop-blur-md border border-emerald-500/30 text-white rounded-2xl p-4 shadow-[0_10px_30px_rgba(16,185,129,0.2)] flex items-start gap-3.5"
                >
                  <div className="p-2 bg-emerald-500/15 rounded-xl border border-emerald-500/30 text-emerald-400 mt-0.5 shrink-0">
                    <Wifi className="w-5 h-5" />
                  </div>
                  <div className="flex-1 text-right">
                    <h4 className="text-xs sm:text-sm font-black text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      متصل بالإنترنت الآن ✅
                    </h4>
                    <p className="text-[11px] sm:text-xs text-gray-200 font-bold leading-relaxed mt-1">
                      تم استعادة الاتصال بالشبكة بنجاح! يمكنك الآن الاستمرار بالمشاهدة بشكل طبيعي.
                    </p>
                  </div>
                  <button 
                    onClick={() => setShowNotification(false)}
                    className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )
            )}
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
