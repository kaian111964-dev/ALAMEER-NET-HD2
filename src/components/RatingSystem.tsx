import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, onValue, set } from 'firebase/database';
import { Star, Sparkles, Users } from 'lucide-react';
import { motion } from 'motion/react';

interface RatingSystemProps {
  itemKey: string;
  category: string;
  itemName: string;
}

export default function RatingSystem({ itemKey, category, itemName }: RatingSystemProps) {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [ratingsData, setRatingsData] = useState<{ [userKey: string]: number }>({});
  const [isSaving, setIsSaving] = useState(false);

  // Retrieve user info
  useEffect(() => {
    try {
      const saved = localStorage.getItem('almalaki_user');
      if (saved) {
        setCurrentUser(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error parsing user session', e);
    }
  }, []);

  // Fetch ratings from Firebase
  useEffect(() => {
    if (!itemKey) return;

    const ratingsRef = ref(db, `ratings/${itemKey}`);
    const unsubscribe = onValue(ratingsRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        setRatingsData(val);
      } else {
        setRatingsData({});
      }
    });

    return () => unsubscribe();
  }, [itemKey]);

  // Set user's existing rating if available
  useEffect(() => {
    if (!currentUser || !ratingsData) {
      setUserRating(0);
      return;
    }
    const safeUserKey = (currentUser.username || currentUser.email || 'anonymous')
      .replace(/[\.\#\$\[\]]/g, '_');
    
    if (ratingsData[safeUserKey] !== undefined) {
      setUserRating(ratingsData[safeUserKey]);
    } else {
      setUserRating(0);
    }
  }, [currentUser, ratingsData]);

  // Calculate stats
  const ratingsList = Object.values(ratingsData) as number[];
  const totalVotes = ratingsList.length;
  const averageRating = totalVotes > 0 
    ? (ratingsList.reduce((acc: number, curr: number) => acc + curr, 0) / totalVotes).toFixed(1) 
    : '0.0';

  const handleRate = async (ratingValue: number) => {
    if (!currentUser || isSaving) return;

    const safeUserKey = (currentUser.username || currentUser.email || 'anonymous')
      .replace(/[\.\#\$\[\]]/g, '_');

    setIsSaving(true);
    try {
      // Save rating to ratings/{itemKey}/{safeUserKey}
      await set(ref(db, `ratings/${itemKey}/${safeUserKey}`), ratingValue);
      setUserRating(ratingValue);
    } catch (error) {
      console.error('Error saving rating:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Only allow ratings for series, movies, programs, anime, and wrestling (all non-live catalog categories)
  if (category === 'live') return null;

  return (
    <div className="bg-slate-950/60 border border-white/5 rounded-2xl p-4 text-right space-y-3.5" dir="rtl">
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h4 className="text-xs sm:text-sm font-black text-white">تقييم المشاهدين</h4>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400 font-bold">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-blue-400" />
            {totalVotes} {totalVotes === 1 ? 'تقييم' : 'تقييمات'}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-1">
        {/* Rating score card */}
        <div className="flex items-center gap-3 bg-gray-900/40 px-3.5 py-2.5 rounded-xl border border-white/5">
          <div className="text-2xl sm:text-3xl font-black text-amber-400">
            {averageRating}
          </div>
          <div className="text-right">
            <div className="flex gap-0.5 mb-0.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const avgNum = parseFloat(averageRating);
                const isFilled = star <= avgNum;
                const isHalf = !isFilled && star - 0.5 <= avgNum;
                return (
                  <Star 
                    key={star} 
                    className={`w-3.5 h-3.5 ${
                      isFilled 
                        ? 'text-amber-400 fill-amber-400' 
                        : isHalf 
                          ? 'text-amber-400 fill-amber-400 opacity-70' 
                          : 'text-gray-600'
                    }`} 
                  />
                );
              })}
            </div>
            <span className="text-[10px] text-gray-400 block font-bold">المتوسط العام للتقييمات</span>
          </div>
        </div>

        {/* User rating interaction */}
        <div className="flex flex-col items-center sm:items-end gap-1.5">
          <span className="text-[10px] sm:text-xs font-black text-gray-400">
            {userRating > 0 ? 'تقييمك الحالي:' : 'شاركنا تقييمك لهذا العمل:'}
          </span>
          <div className="flex gap-1.5 direction-ltr">
            {[1, 2, 3, 4, 5].map((starValue) => {
              const activeLimit = hoverRating || userRating;
              const isStarred = starValue <= activeLimit;
              
              return (
                <motion.button
                  key={starValue}
                  type="button"
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleRate(starValue)}
                  onMouseEnter={() => setHoverRating(starValue)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 cursor-pointer outline-none"
                  title={`تقييم بـ ${starValue} نجوم`}
                  disabled={isSaving}
                >
                  <Star
                    className={`w-6 h-6 transition-colors duration-200 ${
                      isStarred 
                        ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' 
                        : 'text-gray-600 hover:text-amber-400/60'
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
