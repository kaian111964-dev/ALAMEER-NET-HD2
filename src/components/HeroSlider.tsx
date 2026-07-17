import React, { useState, useEffect } from 'react';
import { Play, Plus, Check, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Show } from '../types';

interface HeroSliderProps {
  slides: Show[];
  onPlayClick: (show: Show) => void;
  favorites: string[];
  onToggleFavorite: (showId: string) => void;
}

export default function HeroSlider({
  slides,
  onPlayClick,
  favorites,
  onToggleFavorite,
}: HeroSliderProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const activeShow = slides[currentSlideIndex];
  if (!activeShow) return null;

  const isFavorited = favorites.includes(activeShow.id);

  return (
    <section className="relative h-[85vh] min-h-[550px] md:h-screen w-full overflow-hidden mt-0 select-none bg-gray-950">
      {/* Slides transition container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlideIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000 scale-105"
            style={{ backgroundImage: `url('${activeShow.image}')` }}
          />

          {/* Elegant Left-to-Right Gradients for Cinema Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#0F172A]/85 to-transparent rtl:bg-gradient-to-l rtl:from-[#0F172A] rtl:via-[#0F172A]/85 rtl:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent" />

          {/* Content container */}
          <div className="container mx-auto px-4 h-full flex items-center relative z-10">
            <div className="max-w-2xl text-right">
              {/* Type Tag */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-2 text-sm text-primary font-bold tracking-widest flex items-center gap-2"
              >
                <span className="bg-primary/20 px-3 py-1 rounded-full text-xs">
                  {activeShow.type}
                </span>
                {activeShow.category && (
                  <span className="text-gray-300 font-medium">{activeShow.category}</span>
                )}
                {activeShow.rating && activeShow.rating > 0 && (
                  <span className="flex items-center text-amber-400 gap-1 text-xs">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {activeShow.rating}
                  </span>
                )}
              </motion.div>

              {/* Title */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl md:text-6xl font-extrabold mb-4 text-amber-400 drop-shadow-md leading-tight"
                style={{ textShadow: '0 0 15px rgba(255, 215, 0, 0.4)' }}
              >
                {activeShow.title}
              </motion.h1>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-base md:text-lg mb-8 text-gray-300 max-w-xl leading-relaxed"
              >
                {activeShow.description}
              </motion.p>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap items-center gap-4"
              >
                {/* Custom/Action Button */}
                <button
                  onClick={() => onPlayClick(activeShow)}
                  className="bg-primary hover:bg-opacity-80 text-white px-7 py-3.5 rounded-md font-bold whitespace-nowrap flex items-center gap-2.5 transition-all duration-300 transform hover:scale-[1.03] shadow-lg shadow-primary/30 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>
                    {activeShow.buttonText || (
                      activeShow.targetType === 'راديو' || activeShow.type === 'راديو' ? 'استمع الآن' :
                      activeShow.targetType === 'بث مباشر' || activeShow.type === 'بث مباشر' ? 'مشاهدة البث المباشر' :
                      'شاهــــد الآن'
                    )}
                  </span>
                </button>

                {/* Favorite Button (Only for Movies/Series or when target is Movies/Series) */}
                {(activeShow.type === 'مسلسل' || activeShow.type === 'فيلم' || (activeShow.targetType && (activeShow.targetType === 'مسلسل' || activeShow.targetType === 'فيلم'))) && (
                  <button
                    onClick={() => onToggleFavorite(activeShow.id)}
                    className={`px-6 py-3.5 rounded-md font-bold whitespace-nowrap flex items-center gap-2 border transition-all duration-300 cursor-pointer ${
                      isFavorited
                        ? 'bg-emerald-600/30 border-emerald-500 text-emerald-400 hover:bg-emerald-600/40'
                        : 'bg-gray-800/60 hover:bg-gray-800 text-white border-gray-600'
                    }`}
                  >
                    {isFavorited ? (
                      <>
                        <Check className="w-5 h-5" />
                        <span>في المفضلة</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        <span>إضافة للمفضلة</span>
                      </>
                    )}
                  </button>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Manual Left/Right Arrow Navigation */}
      <div className="absolute inset-y-0 left-4 right-4 flex justify-between items-center z-20 pointer-events-none">
        <button
          onClick={handlePrev}
          className="w-11 h-11 flex items-center justify-center text-white/70 hover:text-white hover:bg-gray-800/70 border border-white/10 rounded-full transition-all duration-300 pointer-events-auto backdrop-blur-sm cursor-pointer"
          title="السابق"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={handleNext}
          className="w-11 h-11 flex items-center justify-center text-white/70 hover:text-white hover:bg-gray-800/70 border border-white/10 rounded-full transition-all duration-300 pointer-events-auto backdrop-blur-sm cursor-pointer"
          title="التالي"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Slide Indicators / Dots */}
      <div className="absolute bottom-16 md:bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => setCurrentSlideIndex(index)}
            className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
              currentSlideIndex === index ? 'w-8 bg-primary' : 'w-2 bg-gray-500/80 hover:bg-gray-400'
            }`}
            title={`شريحة ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
