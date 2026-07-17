import React, { useState } from 'react';
import { X, Clock, Check, Printer, Share2, Clipboard, ArrowRight } from 'lucide-react';
import { RamadanRecipe } from '../types';

interface RecipeModalProps {
  recipe: RamadanRecipe | null;
  onClose: () => void;
}

export default function RecipeModal({ recipe, onClose }: RecipeModalProps) {
  if (!recipe) return null;

  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggleIngredient = (index: number) => {
    setCheckedIngredients(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleCopy = () => {
    const text = `وصفة: ${recipe.title}\n\nالوقت: ${recipe.time}\n\nالمكونات:\n${recipe.ingredients.map(i => `- ${i}`).join('\n')}\n\nالخطوات:\n${recipe.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-fadeIn text-right" dir="rtl">
      {/* Back button and page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-800">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-opacity-90 text-white rounded-xl transition-all cursor-pointer text-xs font-bold shadow-lg shadow-primary/20 self-start"
        >
          <ArrowRight className="w-4 h-4" />
          <span>الرجوع للصفحة السابقة</span>
        </button>
        
        <div className="flex items-center gap-3">
          <Clock className="w-6 h-6 text-primary animate-pulse" />
          <h1 className="text-xl md:text-2xl font-bold text-white">
            وصفة: {recipe.title}
          </h1>
        </div>
      </div>

      <div className="relative w-full bg-[#1E293B]/20 rounded-xl overflow-hidden shadow-2xl border border-gray-800 flex flex-col">

        {/* Recipe Body Scroll */}
        <div className="overflow-y-auto p-6 space-y-6">
          {/* Cover image & Title */}
          <div className="relative aspect-video rounded-xl overflow-hidden shadow-md">
            <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-4">
              <span className="bg-primary text-white text-xs px-3 py-1 rounded-full flex items-center gap-1 font-bold">
                <Clock className="w-3.5 h-3.5" />
                {recipe.time}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-right">
            <h3 className="text-xl md:text-2xl font-bold text-amber-400">{recipe.title}</h3>
            <p className="text-gray-300 text-sm leading-relaxed">{recipe.description}</p>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-800">
            <button
              onClick={handleCopy}
              className="bg-gray-800 hover:bg-gray-700 text-gray-200 hover:text-white px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">تم نسخ الوصفة!</span>
                </>
              ) : (
                <>
                  <Clipboard className="w-4 h-4" />
                  <span>نسخ الوصفة كاملة</span>
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              className="bg-gray-800 hover:bg-gray-700 text-gray-200 hover:text-white px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الوصفة</span>
            </button>
          </div>

          {/* Ingredients list with checkboxes */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-primary flex items-center gap-2">
              <span className="w-1.5 h-4 bg-primary rounded-full" />
              <span>المقادير والمكونات (حدد العناصر المتوفرة لديك)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {recipe.ingredients.map((ing, idx) => {
                const isChecked = !!checkedIngredients[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => toggleIngredient(idx)}
                    className={`w-full text-right p-3 rounded-lg border transition-all flex items-center gap-3 cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-600/10 border-emerald-500/30 text-gray-400 line-through'
                        : 'bg-gray-900/60 border-gray-800 text-gray-200 hover:border-gray-700'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                      isChecked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-600'
                    }`}>
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <span className="text-xs font-medium leading-normal">{ing}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-primary flex items-center gap-2">
              <span className="w-1.5 h-4 bg-primary rounded-full" />
              <span>طريقة التحضير والخطوات</span>
            </h4>
            <div className="space-y-3.5">
              {recipe.steps.map((step, idx) => (
                <div key={idx} className="bg-gray-900/40 border border-gray-800/80 p-4 rounded-xl flex items-start gap-4 text-right">
                  <span className="w-7 h-7 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-xs text-gray-300 leading-relaxed pt-0.5">{step}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
