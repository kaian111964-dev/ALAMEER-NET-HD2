import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, onValue, push, set, remove } from 'firebase/database';
import { 
  ImageIcon, FolderTree, Play, Tv, Film, Sparkles, Plus, Trash2, Edit3, Save, 
  HelpCircle, MonitorPlay, Zap, Sword, Info, Calendar, Download 
} from 'lucide-react';
import { motion } from 'motion/react';

type TabType = 'slider' | 'channels' | 'series' | 'movies' | 'others' | 'socials' | 'home_config' | 'categories';

export default function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<TabType>('slider');

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-blue-600 pb-20 relative">
      {/* Top Banner Accent */}
      <div className="absolute top-0 left-0 right-0 h-[300px] bg-gradient-to-b from-blue-600/10 to-transparent pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 bg-gray-950/80 backdrop-blur-md border-b border-white/5 z-40 p-4 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/20 border border-blue-500/30 rounded-xl">
            <LayoutDashboardIcon />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black bg-gradient-to-l from-white to-gray-300 bg-clip-text text-transparent">لوحة الإدارة الكاملة</h1>
            <p className="text-xs text-blue-400 font-bold">الملكي نت TV • تحكم فوري بكل شيء</p>
          </div>
        </div>
        <button 
          onClick={onLogout} 
          className="bg-red-600/90 hover:bg-red-600 text-white font-bold px-6 py-2 rounded-2xl transition-all duration-300 shadow-lg shadow-red-600/10 hover:scale-105 active:scale-95"
        >
          خروج من اللوحة
        </button>
      </header>

      {/* Main Dashboard Layout */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 relative z-10">
        
        {/* Navigation Tabs */}
        <div className="flex gap-2.5 mb-8 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
          <TabButton active={activeTab === 'slider'} onClick={() => setActiveTab('slider')} icon={<ImageIcon className="w-5 h-5" />} label="إدارة السلايدر" />
          <TabButton active={activeTab === 'channels'} onClick={() => setActiveTab('channels')} icon={<MonitorPlay className="w-5 h-5" />} label="قنوات البث المباشر" />
          <TabButton active={activeTab === 'series'} onClick={() => setActiveTab('series')} icon={<Tv className="w-5 h-5" />} label="إدارة المسلسلات" />
          <TabButton active={activeTab === 'movies'} onClick={() => setActiveTab('movies')} icon={<Film className="w-5 h-5" />} label="إدارة الأفلام" />
          <TabButton active={activeTab === 'others'} onClick={() => setActiveTab('others')} icon={<Sparkles className="w-5 h-5" />} label="الأنمي، البرامج والمصارعة" />
          <TabButton active={activeTab === 'categories'} onClick={() => setActiveTab('categories')} icon={<FolderTree className="w-5 h-5" />} label="إدارة الأقسام والـفـئـات 📁" />
          <TabButton active={activeTab === 'home_config'} onClick={() => setActiveTab('home_config')} icon={<Plus className="w-5 h-5" />} label="إعدادات الصفحة الرئيسية" />
          <TabButton active={activeTab === 'socials'} onClick={() => setActiveTab('socials')} icon={<HelpCircle className="w-5 h-5" />} label="روابط التواصل الاجتماعي" />
        </div>

        {/* Dynamic Managers with motion */}
        <div className="bg-gray-900/90 backdrop-blur-xl p-6 md:p-10 rounded-[32px] border border-blue-500/10 shadow-2xl">
          {activeTab === 'slider' && <SliderManager />}
          {activeTab === 'channels' && <ChannelsManager />}
          {activeTab === 'series' && <SeriesManager />}
          {activeTab === 'movies' && <MoviesManager />}
          {activeTab === 'others' && <OthersManager />}
          {activeTab === 'categories' && <CategoriesManager />}
          {activeTab === 'home_config' && <HomeConfigManager />}
          {activeTab === 'socials' && <SocialsManager />}
        </div>
      </main>
    </div>
  );
}

// Subcomponents helper
function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-5 py-3.5 rounded-2xl font-bold text-sm md:text-base whitespace-nowrap transition-all duration-300 border cursor-pointer ${
        active 
          ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/10 scale-[1.03]' 
          : 'bg-gray-900 text-gray-400 border-white/5 hover:text-white hover:border-white/10'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function LayoutDashboardIcon() {
  return (
    <svg className="w-6 h-6 text-blue-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
    </svg>
  );
}

// 1. Slider Manager
function SliderManager() {
  const [slides, setSlides] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [badge, setBadge] = useState('جديد 🆕');
  const [tag, setTag] = useState('دقة FHD');
  const [category, setCategory] = useState('live');
  const [editingKey, setEditingKey] = useState<string | null>(null);

  useEffect(() => {
    const sliderRef = ref(db, 'slider');
    return onValue(sliderRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
      setSlides(list);
    });
  }, []);

  const handleSave = () => {
    if (!title || !image) return alert('الرجاء إدخال عنوان وصورة السلايدر');
    const data = { title, description, image, badge, tag, category };
    const sliderRef = ref(db, 'slider');
    if (editingKey) {
      set(ref(db, `slider/${editingKey}`), data);
      setEditingKey(null);
    } else {
      push(sliderRef, data);
    }
    setTitle(''); setDescription(''); setImage(''); setBadge('جديد 🆕'); setTag('دقة FHD'); setCategory('live');
  };

  const handleDelete = (key: string) => {
    if (confirm('هل أنت متأكد من حذف هذا السلايدر؟')) {
      remove(ref(db, `slider/${key}`));
    }
  };

  const PRESETS = [
    {
      title: 'البث المباشر لقنوات beIN Sports الحصرية',
      description: 'شاهد باقة قنوات بي ان سبورت الرياضية المشفرة بجودة FHD خالية تماماً من التقطيع والتشويش',
      image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200&auto=format&fit=crop',
      badge: 'مباشر 🔴',
      tag: 'دقة FHD',
      category: 'live'
    },
    {
      title: 'دوري روشن السعودي مباشر على قنوات SSC',
      description: 'تغطية شاملة ومباشرة لكافة مباريات دوري روشن السعودي وكأس خادم الحرمين الشريفين بأعلى دقة',
      image: 'https://images.unsplash.com/photo-1540747737956-378724044453?q=80&w=1200&auto=format&fit=crop',
      badge: 'مباشر 🔴',
      tag: 'دقة 4K',
      category: 'live'
    },
    {
      title: 'أقوى المسلسلات التركية المدبلجة والمترجمة',
      description: 'شاهد مسلسل المؤسس عثمان ومسلسلات الأكشن والدراما التركية الحصرية أولاً بأول بجودة عالية',
      image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?q=80&w=1200&auto=format&fit=crop',
      badge: 'حلقات جديدة 🔥',
      tag: 'مترجم عربي',
      category: 'series'
    },
    {
      title: 'مكتبة سينما الأكشن والأفلام العالمية',
      description: 'مكتبة أفلام مارفل وهوليوود متكاملة ومترجمة بأعلى جودة وصوت محيطي لمشاهدة سينمائية مذهلة',
      image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop',
      badge: 'حصري ⭐',
      tag: 'ترجمة احترافية',
      category: 'movies'
    },
    {
      title: 'مسلسلات وأفلام كرتون الأنمي والطفل',
      description: 'أفضل برامج ومسلسلات الكرتون القديمة والحديثة، سبيستون، والأنمي المترجم للعائلة والأطفال',
      image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1200&auto=format&fit=crop',
      badge: 'ترفيه 🎈',
      tag: 'مدبلج بالكامل',
      category: 'anime'
    },
    {
      title: 'بث مباشر لكافة قنوات MBC ومنصة شاهد',
      description: 'تابع برامجك الترفيهية المفضلة ومسلسلات رمضان والسينما عبر قنوات إم بي سي بث حي متواصل',
      image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?q=80&w=1200&auto=format&fit=crop',
      badge: 'مباشر 🔴',
      tag: 'شاهد VIP',
      category: 'live'
    }
  ];

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setTitle(preset.title);
    setDescription(preset.description);
    setImage(preset.image);
    setBadge(preset.badge);
    setTag(preset.tag);
    setCategory(preset.category);
  };

  const handleInstantAddPreset = (preset: typeof PRESETS[0]) => {
    const sliderRef = ref(db, 'slider');
    push(sliderRef, preset);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-blue-400 mb-2">إدارة عروض السلايدر (Slider)</h2>
        <p className="text-gray-400 text-sm">أضف شرائح إعلانية رائعة تظهر في أعلى الصفحة الرئيسية للتطبيق.</p>
      </div>

      {/* Preset Slides Quick Add Panel */}
      <div className="bg-gray-900/60 p-5 rounded-2xl border border-blue-500/10 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
          <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
          <h3 className="font-extrabold text-sm text-amber-400">خيارات وشرائح جاهزة للإضافة السريعة 🚀</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PRESETS.map((p, idx) => (
            <div key={idx} className="bg-gray-950/80 p-3.5 rounded-xl border border-white/5 hover:border-blue-500/20 transition-all flex flex-col justify-between text-right">
              <div>
                <img src={p.image} className="w-full h-24 object-cover rounded-lg border border-white/5 mb-2.5" alt="" />
                <h4 className="font-extrabold text-xs text-white line-clamp-1">{p.title}</h4>
                <p className="text-[10px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">{p.description}</p>
                <div className="flex gap-1.5 mt-2">
                  <span className="bg-blue-600/10 text-blue-400 text-[9px] font-bold px-1.5 py-0.5 rounded-md">{p.badge}</span>
                  <span className="bg-gray-900 text-gray-400 text-[9px] font-bold px-1.5 py-0.5 rounded-md">{p.tag}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4.5">
                <button
                  onClick={() => handleApplyPreset(p)}
                  className="py-1.5 px-2 bg-gray-900 hover:bg-slate-800 text-[10px] font-bold rounded-lg transition-all text-center border border-white/5 cursor-pointer"
                >
                  📝 تعبئة بالنموذج
                </button>
                <button
                  onClick={() => handleInstantAddPreset(p)}
                  className="py-1.5 px-2 bg-[#ff7d04]/10 hover:bg-[#ff7d04] hover:text-white text-[#ff7d04] text-[10px] font-black rounded-lg transition-all text-center border border-[#ff7d04]/20 cursor-pointer"
                >
                  ⚡ إضافة فورا
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-950/40 p-6 rounded-2xl border border-white/5">
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">عنوان العرض الترويجي</label>
          <input type="text" placeholder="مثال: البث المباشر للقنوات الرياضية" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">وصف العرض</label>
          <textarea placeholder="وصف قصير وجذاب يصف العرض..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right h-20" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط صورة الخلفية للسلايدر</label>
          <input type="text" placeholder="https://example.com/image.jpg" value={image} onChange={(e) => setImage(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">الوسم/الملصق (Badge)</label>
          <input type="text" placeholder="مثال: مباشر 🔴 أو حصري ⭐" value={badge} onChange={(e) => setBadge(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">تسمية دقة العرض</label>
          <input type="text" placeholder="مثال: دقة FHD أو حلقات كاملة" value={tag} onChange={(e) => setTag(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">القسم المستهدف عند النقر</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right text-gray-300">
            <option value="live">البث المباشر</option>
            <option value="series">المسلسلات</option>
            <option value="movies">الأفلام</option>
            <option value="programs">البرامج</option>
            <option value="anime">الأنمي</option>
            <option value="wrestling">المصارعة</option>
          </select>
        </div>
        
        <button onClick={handleSave} className="col-span-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 cursor-pointer mt-2">
          <Save className="w-5 h-5" />
          <span>{editingKey ? 'تحديث الشريحة الحالية' : 'إضافة شريحة جديدة للسلايدر'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold border-b border-white/5 pb-2">الشرائح الحالية ({slides.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {slides.map(slide => (
            <div key={slide.key} className="bg-gray-950 p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
              <div className="flex gap-4">
                <img src={slide.image || undefined} className="w-24 h-16 object-cover rounded-xl border border-white/5 bg-gray-900" alt="" />
                <div>
                  <h4 className="font-extrabold text-sm line-clamp-1">{slide.title}</h4>
                  <p className="text-gray-500 text-xs line-clamp-1 mt-1">{slide.description}</p>
                  <span className="inline-block bg-blue-600/20 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-md mt-2">{slide.badge}</span>
                </div>
              </div>
              <div className="flex gap-2 border-t border-white/5 pt-3 mt-4 justify-end">
                <button 
                  onClick={() => {
                    setEditingKey(slide.key);
                    setTitle(slide.title);
                    setDescription(slide.description || '');
                    setImage(slide.image);
                    setBadge(slide.badge || 'جديد 🆕');
                    setTag(slide.tag || 'دقة FHD');
                    setCategory(slide.category || 'live');
                  }}
                  className="px-3.5 py-1.5 bg-gray-900 hover:bg-blue-600 hover:text-white border border-white/5 hover:border-blue-500 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> تعديل
                </button>
                <button onClick={() => handleDelete(slide.key)} className="px-3.5 py-1.5 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" /> حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 2. Channels Manager (Live Category)
function ChannelsManager() {
  const [channels, setChannels] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [section, setSection] = useState('news');
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [high, setHigh] = useState('');
  const [medium, setMedium] = useState('');
  const [low, setLow] = useState('');
  const [mobile, setMobile] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);

  useEffect(() => {
    const categoriesRef = ref(db, 'categories');
    return onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) : [];
      setCategories(list.filter((c: any) => c.type === 'live'));
    });
  }, []);

  useEffect(() => {
    const channelsRef = ref(db, `channels/${section}`);
    return onValue(channelsRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
      setChannels(list);
    });
  }, [section]);

  const handleSave = () => {
    if (!name || !image) return alert('الرجاء إدخال اسم القناة وصورتها');
    const data = { name, image, high, medium, low, mobile };
    const channelsRef = ref(db, `channels/${section}`);
    if (editingKey) {
      set(ref(db, `channels/${section}/${editingKey}`), data);
      setEditingKey(null);
    } else {
      push(channelsRef, data);
    }
    setName(''); setImage(''); setHigh(''); setMedium(''); setLow(''); setMobile('');
  };

  const handleDelete = (key: string) => {
    if (confirm('هل أنت متأكد من حذف هذه القناة؟')) {
      remove(ref(db, `channels/${section}/${key}`));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-blue-400 mb-2">إدارة قنوات البث المباشر</h2>
        <p className="text-gray-400 text-sm">قم بإدارة القنوات الرياضية والترفيهية، وإضافة خوادم متعددة الجودة.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-950/40 p-6 rounded-2xl border border-white/5">
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">اختر باقة القنوات</label>
          <select value={section} onChange={(e) => { setSection(e.target.value); setEditingKey(null); }} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right text-gray-300">
            {categories.length > 0 ? (
              categories.map((c) => (
                <option key={c.key} value={c.key}>{c.name}</option>
              ))
            ) : (
              <>
                <option value="news">قنوات الأخبار</option>
                <option value="bein">قنوات beIN</option>
                <option value="ssc">قنوات SSC</option>
                <option value="sports">قنوات رياضية</option>
                <option value="documentary">قنوات وثائقية</option>
                <option value="kids">قنوات أطفال</option>
                <option value="variety">قنوات منوعة</option>
              </>
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">اسم القناة</label>
          <input type="text" placeholder="مثال: beIN Sports 1 HD" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط صورة/شعار القناة</label>
          <input type="text" placeholder="رابط شعار القناة بجودة ممتازة" value={image} onChange={(e) => setImage(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط البث - جودة عالية HD</label>
          <input type="text" placeholder="https://example.com/stream_high.m3u8" value={high} onChange={(e) => setHigh(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط البث - جودة متوسطة SD</label>
          <input type="text" placeholder="https://example.com/stream_med.m3u8" value={medium} onChange={(e) => setMedium(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط البث - جودة منخفضة LQ</label>
          <input type="text" placeholder="https://example.com/stream_low.m3u8" value={low} onChange={(e) => setLow(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط البث - جودة الجوال 3G</label>
          <input type="text" placeholder="https://example.com/stream_mobile.m3u8" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>

        <button onClick={handleSave} className="col-span-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 cursor-pointer mt-2">
          <Save className="w-5 h-5" />
          <span>{editingKey ? 'تحديث بيانات القناة الحالية' : 'إضافة قناة جديدة'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold border-b border-white/5 pb-2">القنوات الحالية في هذا القسم ({channels.length})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {channels.map(ch => (
            <div key={ch.key} className="bg-gray-950 p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
              <div className="flex gap-4 items-center">
                <img src={ch.image || undefined} className="w-16 h-12 object-cover rounded-xl border border-white/5 bg-gray-900" alt="" />
                <h4 className="font-extrabold text-sm">{ch.name}</h4>
              </div>
              <div className="flex gap-2 border-t border-white/5 pt-3 mt-4 justify-end">
                <button 
                  onClick={() => {
                    setEditingKey(ch.key);
                    setName(ch.name);
                    setImage(ch.image);
                    setHigh(ch.high || '');
                    setMedium(ch.medium || '');
                    setLow(ch.low || '');
                    setMobile(ch.mobile || '');
                  }}
                  className="px-3 py-1.5 bg-gray-900 hover:bg-blue-600 hover:text-white border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" /> تعديل
                </button>
                <button onClick={() => handleDelete(ch.key)} className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer">
                  <Trash2 className="w-3 h-3" /> حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 3. Series Manager
function SeriesManager() {
  const [series, setSeries] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('yemeni');
  const [year, setYear] = useState(''); // سنة الانتاج
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [ramadanType, setRamadanType] = useState('arabic');

  // Seasons & Episodes states
  const [selectedSeriesForSeasons, setSelectedSeriesForSeasons] = useState<any | null>(null);
  const [seasons, setSeasons] = useState<any[]>([]);
  const [newSeasonName, setNewSeasonName] = useState('');
  const [selectedSeason, setSelectedSeason] = useState<any | null>(null);

  // Episodes states
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [episodeName, setEpisodeName] = useState('');
  
  // Watch links states
  const [epHigh, setEpHigh] = useState('');
  const [epMedium, setEpMedium] = useState('');
  const [epLow, setEpLow] = useState('');
  const [epMobile, setEpMobile] = useState('');

  // Download links states
  const [dlHigh, setDlHigh] = useState('');
  const [dlMedium, setDlMedium] = useState('');
  const [dlLow, setDlLow] = useState('');
  const [dlMobile, setDlMobile] = useState('');

  const [editingEpisodeKey, setEditingEpisodeKey] = useState<string | null>(null);

  // Fetch categories
  useEffect(() => {
    const categoriesRef = ref(db, 'categories');
    return onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) : [];
      setCategories(list.filter((c: any) => c.type === 'series'));
    });
  }, []);

  // Fetch all series
  useEffect(() => {
    const seriesRef = ref(db, 'series');
    return onValue(seriesRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
      setSeries(list);
    });
  }, []);

  // Fetch seasons for the selected series
  useEffect(() => {
    if (!selectedSeriesForSeasons) {
      setSeasons([]);
      return;
    }
    const seasonsRef = ref(db, `series/${selectedSeriesForSeasons.key}/seasons`);
    return onValue(seasonsRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
      setSeasons(list);

      // Maintain active season selection state if it updates in Firebase
      if (selectedSeason) {
        const stillExists = list.find(s => s.key === selectedSeason.key);
        if (stillExists) {
          setSelectedSeason(stillExists);
        } else {
          setSelectedSeason(null);
        }
      }
    });
  }, [selectedSeriesForSeasons]);

  // Fetch episodes for the selected season
  useEffect(() => {
    if (!selectedSeriesForSeasons || !selectedSeason) {
      setEpisodes([]);
      return;
    }
    const episodesRef = ref(db, `series/${selectedSeriesForSeasons.key}/seasons/${selectedSeason.key}/episodes`);
    return onValue(episodesRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
      setEpisodes(list);
    });
  }, [selectedSeriesForSeasons, selectedSeason]);

  const handleSave = () => {
    if (!name || !image) return alert('الرجاء إدخال اسم المسلسل وصورته');
    const data = { name, image, description, category, year, ramadanType: category === 'ramadan' ? ramadanType : null };
    const seriesRef = ref(db, 'series');
    if (editingKey) {
      set(ref(db, `series/${editingKey}`), {
        ...data,
        seasons: series.find(s => s.key === editingKey)?.seasons || null
      });
      setEditingKey(null);
    } else {
      push(seriesRef, data);
    }
    setName(''); setImage(''); setDescription(''); setYear('');
  };

  const handleDelete = (key: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المسلسل بالكامل؟')) {
      remove(ref(db, `series/${key}`));
    }
  };

  const handleAddSeason = () => {
    if (!newSeasonName) return alert('الرجاء إدخال اسم الموسم (مثال: الموسم الأول)');
    const seasonRef = ref(db, `series/${selectedSeriesForSeasons.key}/seasons`);
    push(seasonRef, { name: newSeasonName });
    setNewSeasonName('');
  };

  const handleDeleteSeason = (seasonKey: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الموسم بكل حلقاته؟')) {
      remove(ref(db, `series/${selectedSeriesForSeasons.key}/seasons/${seasonKey}`));
      if (selectedSeason?.key === seasonKey) {
        setSelectedSeason(null);
      }
    }
  };

  const handleSaveEpisode = () => {
    if (!episodeName) return alert('الرجاء إدخال اسم الحلقة (مثال: الحلقة 1)');
    const episodeData = {
      name: episodeName,
      high: epHigh,
      medium: epMedium,
      low: epLow,
      mobile: epMobile,
      dlHigh,
      dlMedium,
      dlLow,
      dlMobile
    };
    const epRef = ref(db, `series/${selectedSeriesForSeasons.key}/seasons/${selectedSeason.key}/episodes`);

    if (editingEpisodeKey) {
      set(ref(db, `series/${selectedSeriesForSeasons.key}/seasons/${selectedSeason.key}/episodes/${editingEpisodeKey}`), episodeData);
      setEditingEpisodeKey(null);
    } else {
      push(epRef, episodeData);
    }

    setEpisodeName('');
    setEpHigh('');
    setEpMedium('');
    setEpLow('');
    setEpMobile('');
    setDlHigh('');
    setDlMedium('');
    setDlLow('');
    setDlMobile('');
  };

  const handleDeleteEpisode = (epKey: string) => {
    if (confirm('هل أنت متأكد من حذف هذه الحلقة؟')) {
      remove(ref(db, `series/${selectedSeriesForSeasons.key}/seasons/${selectedSeason.key}/episodes/${epKey}`));
    }
  };

  // If managing seasons & episodes of a specific series
  if (selectedSeriesForSeasons) {
    return (
      <div className="space-y-8 animate-fade-in text-right" dir="rtl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div>
            <span className="text-xs text-blue-500 font-bold block mb-1">إدارة المحتوى المتقدم</span>
            <h2 className="text-xl md:text-2xl font-black text-white">إدارة مواسم وحلقات: <span className="text-blue-400">{selectedSeriesForSeasons.name}</span></h2>
          </div>
          <button
            onClick={() => {
              setSelectedSeriesForSeasons(null);
              setSelectedSeason(null);
            }}
            className="px-5 py-2.5 bg-gray-900 border border-white/5 hover:border-blue-500/30 hover:bg-blue-600/10 text-gray-300 hover:text-blue-400 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer w-fit self-end"
          >
            <span>العودة لقائمة المسلسلات</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Column 1: Seasons List & Add Season */}
          <div className="lg:col-span-4 bg-gray-950/40 p-6 rounded-3xl border border-white/5 space-y-6">
            <div>
              <h3 className="text-lg font-extrabold text-blue-400 mb-1">المواسم المتوفرة</h3>
              <p className="text-gray-500 text-xs">قم بإنشاء المواسم الخاصة بهذا المسلسل.</p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="مثال: الموسم الأول"
                value={newSeasonName}
                onChange={(e) => setNewSeasonName(e.target.value)}
                className="flex-1 p-3 bg-gray-900 border border-white/5 focus:border-blue-500 text-white rounded-xl outline-none text-right text-sm"
              />
              <button
                onClick={handleAddSeason}
                className="px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all flex items-center gap-1 text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" /> إضافة
              </button>
            </div>

            <div className="space-y-2 max-h-[350px] overflow-y-auto scrollbar-thin pr-1">
              {seasons.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">لا يوجد مواسم مضافة بعد.</div>
              ) : (
                seasons.map((season) => (
                  <div
                    key={season.key}
                    onClick={() => {
                      setSelectedSeason(season);
                      setEditingEpisodeKey(null);
                      setEpisodeName('');
                      setEpHigh('');
                      setEpMedium('');
                      setEpLow('');
                      setEpMobile('');
                      setDlHigh('');
                      setDlMedium('');
                      setDlLow('');
                      setDlMobile('');
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedSeason?.key === season.key
                        ? 'bg-blue-600/15 border-blue-500/40 text-blue-400 shadow-md'
                        : 'bg-gray-900/40 border-white/5 text-gray-300 hover:border-white/10 hover:bg-gray-900/80'
                    }`}
                  >
                    <span className="font-bold text-sm md:text-base">{season.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSeason(season.key);
                      }}
                      className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 2: Episodes Management */}
          <div className="lg:col-span-8 bg-gray-950/40 p-6 rounded-3xl border border-white/5 space-y-6">
            {!selectedSeason ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-500 min-h-[300px]">
                <FolderTree className="w-12 h-12 text-gray-700 mb-3 animate-bounce" />
                <p className="font-bold text-base">يرجى تحديد أو إضافة موسم أولاً</p>
                <p className="text-xs mt-1 text-gray-600">اختر موسماً من القائمة الجانبية لإدارة الحلقات الخاصة به.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-extrabold text-blue-400 mb-1">إدارة حلقات {selectedSeason.name}</h3>
                  <p className="text-gray-500 text-xs">أضف روابط المشاهدة والتحميل لكل حلقة بجودات متعددة.</p>
                </div>

                {/* Form to Add/Edit Episode */}
                <div className="bg-gray-900/50 p-5 rounded-2xl border border-white/5 space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 mb-1.5 mr-1">عنوان / اسم الحلقة</label>
                    <input
                      type="text"
                      placeholder="مثال: الحلقة 1 أو الحلقة الأولى"
                      value={episodeName}
                      onChange={(e) => setEpisodeName(e.target.value)}
                      className="w-full p-3 bg-gray-950 border border-white/5 rounded-xl outline-none focus:border-blue-500 text-right text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    {/* Watch Links Group */}
                    <div className="space-y-3 p-4 bg-gray-950/50 rounded-2xl border border-blue-500/10">
                      <h4 className="text-xs font-black text-blue-400 border-b border-white/5 pb-2">🎥 روابط المشاهدة المباشرة</h4>
                      
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 mb-1">رابط البث - جودة عالية HD</label>
                        <input
                          type="text"
                          placeholder="https://example.com/ep1_high.m3u8"
                          value={epHigh}
                          onChange={(e) => setEpHigh(e.target.value)}
                          className="w-full p-2.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 text-left text-[11px] text-white"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 mb-1">رابط البث - جودة متوسطة SD</label>
                        <input
                          type="text"
                          placeholder="https://example.com/ep1_med.m3u8"
                          value={epMedium}
                          onChange={(e) => setEpMedium(e.target.value)}
                          className="w-full p-2.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 text-left text-[11px] text-white"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 mb-1">رابط البث - جودة منخفضة LQ</label>
                        <input
                          type="text"
                          placeholder="https://example.com/ep1_low.m3u8"
                          value={epLow}
                          onChange={(e) => setEpLow(e.target.value)}
                          className="w-full p-2.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 text-left text-[11px] text-white"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 mb-1">رابط البث - جودة الجوال 3G</label>
                        <input
                          type="text"
                          placeholder="https://example.com/ep1_mobile.m3u8"
                          value={epMobile}
                          onChange={(e) => setEpMobile(e.target.value)}
                          className="w-full p-2.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 text-left text-[11px] text-white"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    {/* Download Links Group */}
                    <div className="space-y-3 p-4 bg-gray-950/50 rounded-2xl border border-green-500/10">
                      <h4 className="text-xs font-black text-green-400 border-b border-white/5 pb-2">📥 روابط تحميل الحلقة</h4>
                      
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 mb-1">رابط تحميل - جودة عالية HD</label>
                        <input
                          type="text"
                          placeholder="https://example.com/ep1_high_dl.mp4"
                          value={dlHigh}
                          onChange={(e) => setDlHigh(e.target.value)}
                          className="w-full p-2.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-green-500 text-left text-[11px] text-white"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 mb-1">رابط تحميل - جودة متوسطة SD</label>
                        <input
                          type="text"
                          placeholder="https://example.com/ep1_med_dl.mp4"
                          value={dlMedium}
                          onChange={(e) => setDlMedium(e.target.value)}
                          className="w-full p-2.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-green-500 text-left text-[11px] text-white"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 mb-1">رابط تحميل - جودة منخفضة LQ</label>
                        <input
                          type="text"
                          placeholder="https://example.com/ep1_low_dl.mp4"
                          value={dlLow}
                          onChange={(e) => setDlLow(e.target.value)}
                          className="w-full p-2.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-green-500 text-left text-[11px] text-white"
                          dir="ltr"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 mb-1">رابط تحميل - جودة الجوال 3G</label>
                        <input
                          type="text"
                          placeholder="https://example.com/ep1_mobile_dl.mp4"
                          value={dlMobile}
                          onChange={(e) => setDlMobile(e.target.value)}
                          className="w-full p-2.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-green-500 text-left text-[11px] text-white"
                          dir="ltr"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleSaveEpisode}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 text-sm cursor-pointer mt-2 shadow-lg shadow-blue-600/10 animate-pulse"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingEpisodeKey ? 'حفظ تعديلات الحلقة' : 'إضافة الحلقة'}</span>
                  </button>
                </div>

                {/* Episodes List */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold border-b border-white/5 pb-2">الحلقات المضافة ({episodes.length})</h4>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto scrollbar-thin pr-1">
                    {episodes.length === 0 ? (
                      <div className="text-center py-6 text-gray-500 text-sm">لا يوجد حلقات مضافة في هذا الموسم بعد.</div>
                    ) : (
                      episodes.map((ep) => (
                        <div key={ep.key} className="p-3 bg-gray-950 border border-white/5 rounded-xl flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="p-1.5 bg-blue-600/20 text-blue-400 rounded-lg"><Play className="w-3.5 h-3.5 fill-current" /></span>
                            <span className="font-extrabold">{ep.name}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditingEpisodeKey(ep.key);
                                setEpisodeName(ep.name);
                                setEpHigh(ep.high || '');
                                setEpMedium(ep.medium || '');
                                setEpLow(ep.low || '');
                                setEpMobile(ep.mobile || '');
                                setDlHigh(ep.dlHigh || '');
                                setDlMedium(ep.dlMedium || '');
                                setDlLow(ep.dlLow || '');
                                setDlMobile(ep.dlMobile || '');
                              }}
                              className="p-1.5 bg-gray-900 hover:bg-blue-600 hover:text-white border border-white/5 rounded-lg text-xs transition-all cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteEpisode(ep.key)}
                              className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-lg text-xs transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-blue-400 mb-2">إدارة المسلسلات العربية والتركية</h2>
        <p className="text-gray-400 text-sm">أضف المسلسلات وصنفها ليسهل على الزوار تصفحها حسب الفئة المطلوبة.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-950/40 p-6 rounded-2xl border border-white/5">
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">تصنيف المسلسل</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right text-gray-300 font-bold">
            {categories.length > 0 ? (
              categories.map((c) => (
                <option key={c.key} value={c.key}>{c.name}</option>
              ))
            ) : (
              <>
                <option value="yemeni">مسلسلات يمنية 🇾🇪</option>
                <option value="arabic">مسلسلات عربية 🇸🇦</option>
                <option value="egyptian">مسلسلات مصرية 🇪🇬</option>
                <option value="turkish">مسلسلات تركية 🇹🇷</option>
                <option value="indian">مسلسلات هندية 🇮🇳</option>
                <option value="foreign">مسلسلات أجنبية 🇺🇸</option>
                <option value="ramadan">مسلسلات رمضان المبارك 🌙</option>
                <option value="gulf">مسلسلات خليجية 🇰🇼</option>
              </>
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">اسم المسلسل</label>
          <input type="text" placeholder="اسم المسلسل" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right font-bold" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">سنة الإنتاج</label>
          <input type="text" placeholder="مثال: 2026" value={year} onChange={(e) => setYear(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right font-bold" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط غلاف المسلسل</label>
          <input type="text" placeholder="رابط صورة الغلاف" value={image} onChange={(e) => setImage(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        {category === 'ramadan' && (
          <div className="col-span-2 bg-gray-900 p-4 rounded-xl border border-white/5">
            <label className="block text-xs font-bold text-gray-400 mb-2 mr-1 font-black">فئة مسلسل رمضان</label>
            <select value={ramadanType} onChange={(e) => setRamadanType(e.target.value)} className="w-full p-3 bg-gray-950 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right text-gray-300 font-bold">
              <option value="arabic">مسلسلات يمنية وعربية 🇸🇦</option>
              <option value="other">مسلسلات تركية وأجنبية وهندية مترجمة/مدبلجة 🌍</option>
            </select>
          </div>
        )}
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">وصف وقصة المسلسل</label>
          <textarea placeholder="اكتب نبذة عن القصة والأبطال بالتفصيل..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right h-24" />
        </div>

        <button onClick={handleSave} className="col-span-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 cursor-pointer mt-2">
          <Save className="w-5 h-5" />
          <span>{editingKey ? 'تحديث المسلسل الحالي' : 'إضافة مسلسل جديد'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold border-b border-white/5 pb-2">المسلسلات الحالية ({series.length})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {series.map(s => (
            <div key={s.key} className="bg-gray-950 p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
              <div className="flex gap-4">
                <img src={s.image || undefined} className="w-16 h-20 object-cover rounded-xl border border-white/5 bg-gray-900" alt="" />
                <div>
                  <h4 className="font-extrabold text-sm line-clamp-2">{s.name}</h4>
                  <span className="inline-block bg-blue-600/20 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-md mt-2">{s.category}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-white/5 pt-3 mt-4 justify-end">
                <button 
                  onClick={() => {
                    setSelectedSeriesForSeasons(s);
                    setSelectedSeason(null);
                  }}
                  className="px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border border-blue-500/10"
                >
                  <FolderTree className="w-3.5 h-3.5" /> المواسم والحلقات
                </button>
                <button 
                  onClick={() => {
                    setEditingKey(s.key);
                    setName(s.name);
                    setImage(s.image);
                    setCategory(s.category || 'yemeni');
                    setYear(s.year || '');
                    setDescription(s.description || '');
                    setRamadanType(s.ramadanType || 'arabic');
                  }}
                  className="px-3 py-1.5 bg-gray-900 hover:bg-blue-600 hover:text-white border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" /> تعديل
                </button>
                <button onClick={() => handleDelete(s.key)} className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer">
                  <Trash2 className="w-3 h-3" /> حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 4. Movies Manager
function MoviesManager() {
  const [movies, setMovies] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('arabic');
  const [high, setHigh] = useState(''); // Video playing stream url
  const [editingKey, setEditingKey] = useState<string | null>(null);

  useEffect(() => {
    const categoriesRef = ref(db, 'categories');
    return onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) : [];
      setCategories(list.filter((c: any) => c.type === 'movies'));
    });
  }, []);

  useEffect(() => {
    const moviesRef = ref(db, 'movies');
    return onValue(moviesRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
      setMovies(list);
    });
  }, []);

  const handleSave = () => {
    if (!name || !image) return alert('الرجاء إدخال اسم الفيلم وصورته');
    const data = { name, image, description, category, high };
    const moviesRef = ref(db, 'movies');
    if (editingKey) {
      set(ref(db, `movies/${editingKey}`), data);
      setEditingKey(null);
    } else {
      push(moviesRef, data);
    }
    setName(''); setImage(''); setDescription(''); setHigh('');
  };

  const handleDelete = (key: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الفيلم؟')) {
      remove(ref(db, `movies/${key}`));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-blue-400 mb-2">إدارة الأفلام السينمائية</h2>
        <p className="text-gray-400 text-sm">أضف أحدث الأفلام وصنفها ليسهل على المستخدمين الاستمتاع بمشاهدتها.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-950/40 p-6 rounded-2xl border border-white/5">
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">تصنيف الفيلم</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right text-gray-300">
            {categories.length > 0 ? (
              categories.map((c) => (
                <option key={c.key} value={c.key}>{c.name}</option>
              ))
            ) : (
              <>
                <option value="arabic">أفلام عربية 🍿</option>
                <option value="foreign">أفلام أجنبية 🎬</option>
                <option value="turkish">أفلام تركية 🇹🇷</option>
                <option value="indian">أفلام هندية 🇮🇳</option>
              </>
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">اسم الفيلم</label>
          <input type="text" placeholder="مثال: فيلم الحرب والقتال المترجم" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط بوستر الفيلم</label>
          <input type="text" placeholder="رابط صورة بوستر الفيلم" value={image} onChange={(e) => setImage(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط تشغيل الفيلم (رابط فيديو مباشر أو يوتيوب)</label>
          <input type="text" placeholder="https://example.com/movie_stream.mp4" value={high} onChange={(e) => setHigh(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">نبذة قصيرة وقصة الفيلم</label>
          <textarea placeholder="اكتب قصة الفيلم والحديث والتشويق..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right h-20" />
        </div>

        <button onClick={handleSave} className="col-span-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 cursor-pointer mt-2">
          <Save className="w-5 h-5" />
          <span>{editingKey ? 'تحديث الفيلم الحالي' : 'إضافة فيلم جديد'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold border-b border-white/5 pb-2">الأفلام الحالية ({movies.length})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {movies.map(m => (
            <div key={m.key} className="bg-gray-950 p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
              <div className="flex gap-4">
                <img src={m.image || undefined} className="w-16 h-20 object-cover rounded-xl border border-white/5 bg-gray-900" alt="" />
                <div>
                  <h4 className="font-extrabold text-sm line-clamp-2">{m.name}</h4>
                  <span className="inline-block bg-blue-600/20 text-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-md mt-2">{m.category}</span>
                </div>
              </div>
              <div className="flex gap-2 border-t border-white/5 pt-3 mt-4 justify-end">
                <button 
                  onClick={() => {
                    setEditingKey(m.key);
                    setName(m.name);
                    setImage(m.image);
                    setCategory(m.category || 'arabic');
                    setHigh(m.high || '');
                    setDescription(m.description || '');
                  }}
                  className="px-3 py-1.5 bg-gray-900 hover:bg-blue-600 hover:text-white border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" /> تعديل
                </button>
                <button onClick={() => handleDelete(m.key)} className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer">
                  <Trash2 className="w-3 h-3" /> حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 5. Others Manager (programs, anime, wrestling)
function OthersManager() {
  const [items, setItems] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [section, setSection] = useState('programs');
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [high, setHigh] = useState(''); // Stream URL
  const [editingKey, setEditingKey] = useState<string | null>(null);

  useEffect(() => {
    const categoriesRef = ref(db, 'categories');
    return onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.values(data) : [];
      setCategories(list.filter((c: any) => c.type === 'others'));
    });
  }, []);

  useEffect(() => {
    const dataRef = ref(db, section);
    return onValue(dataRef, (snapshot) => {
      const data = snapshot.val();
      const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
      setItems(list);
    });
  }, [section]);

  const handleSave = () => {
    if (!name || !image) return alert('الرجاء إدخال الاسم والصورة');
    const data = { name, image, description, high };
    const dataRef = ref(db, section);
    if (editingKey) {
      set(ref(db, `${section}/${editingKey}`), data);
      setEditingKey(null);
    } else {
      push(dataRef, data);
    }
    setName(''); setImage(''); setDescription(''); setHigh('');
  };

  const handleDelete = (key: string) => {
    if (confirm('هل متأكد من الحذف؟')) {
      remove(ref(db, `${section}/${key}`));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-blue-400 mb-2">إدارة البرامج، الأنمي، والمصارعة</h2>
        <p className="text-gray-400 text-sm">أضف المحتوى الترفيهي المتنوع لهذه الأقسام المميزة بكفاءة.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-950/40 p-6 rounded-2xl border border-white/5">
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">اختر القسم</label>
          <select value={section} onChange={(e) => { setSection(e.target.value); setEditingKey(null); }} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right text-gray-300">
            {categories.length > 0 ? (
              categories.map((c) => (
                <option key={c.key} value={c.key}>{c.name}</option>
              ))
            ) : (
              <>
                <option value="programs">📺 برامج تلفزيونية</option>
                <option value="anime">⚡ مسلسلات وأفلام أنمي</option>
                <option value="wrestling">💪 عروض مصارعة حرة</option>
                <option value="recipes">🍳 طبخات رمضان المبارك</option>
              </>
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">الاسم/العنوان</label>
          <input type="text" placeholder="مثال: مهرجان المصارعة الحرة الحصري" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط صورة الغلاف</label>
          <input type="text" placeholder="رابط صورة الغلاف" value={image} onChange={(e) => setImage(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">رابط تشغيل الفيديو</label>
          <input type="text" placeholder="أدخل رابط بث العرض" value={high} onChange={(e) => setHigh(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">نبذة ووصف</label>
          <textarea placeholder="اكتب وصفًا موجزًا للمحتوى..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right h-20" />
        </div>

        <button onClick={handleSave} className="col-span-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 cursor-pointer mt-2">
          <Save className="w-5 h-5" />
          <span>{editingKey ? 'تحديث المحتوى الحالي' : 'إضافة محتوى جديد'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold border-b border-white/5 pb-2">المحتوى الحالي في هذا القسم ({items.length})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {items.map(it => (
            <div key={it.key} className="bg-gray-950 p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
              <div className="flex gap-4">
                <img src={it.image || undefined} className="w-16 h-16 object-cover rounded-xl border border-white/5 bg-gray-900" alt="" />
                <h4 className="font-extrabold text-sm line-clamp-2">{it.name}</h4>
              </div>
              <div className="flex gap-2 border-t border-white/5 pt-3 mt-4 justify-end">
                <button 
                  onClick={() => {
                    setEditingKey(it.key);
                    setName(it.name);
                    setImage(it.image);
                    setHigh(it.high || '');
                    setDescription(it.description || '');
                  }}
                  className="px-3 py-1.5 bg-gray-900 hover:bg-blue-600 hover:text-white border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" /> تعديل
                </button>
                <button onClick={() => handleDelete(it.key)} className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer">
                  <Trash2 className="w-3 h-3" /> حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SocialsManager() {
  const [facebook, setFacebook] = useState('');
  const [instagram, setInstagram] = useState('');
  const [twitter, setTwitter] = useState('');
  const [pinterest, setPinterest] = useState('');
  const [loading, setLoading] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const socialsRef = ref(db, 'socials');
    const unsubscribe = onValue(socialsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setFacebook(data.facebook || '');
        setInstagram(data.instagram || '');
        setTwitter(data.twitter || '');
        setPinterest(data.pinterest || '');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    try {
      await set(ref(db, 'socials'), {
        facebook,
        instagram,
        twitter,
        pinterest
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e) {
      alert('حدث خطأ أثناء الحفظ');
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-blue-400 font-extrabold animate-pulse">
        جاري تحميل روابط التواصل الاجتماعي...
      </div>
    );
  }

  return (
    <div className="space-y-8 text-right" dir="rtl">
      <div>
        <h2 className="text-2xl font-black text-blue-400 mb-2">إدارة روابط التواصل الاجتماعي 🌐</h2>
        <p className="text-gray-400 text-sm">حدد الروابط المخصصة للأزرار العائمة في التطبيق لتمكين المستخدمين من الوصول إليك بسهولة.</p>
      </div>

      <div className="bg-gray-950/40 p-6 rounded-2xl border border-white/5 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 mr-1 text-right">رابط فيسبوك (Facebook)</label>
            <input 
              type="text" 
              placeholder="https://facebook.com/yourpage" 
              value={facebook} 
              onChange={(e) => setFacebook(e.target.value)} 
              className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-left" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 mr-1 text-right">رابط انستغرام (Instagram)</label>
            <input 
              type="text" 
              placeholder="https://instagram.com/yourprofile" 
              value={instagram} 
              onChange={(e) => setInstagram(e.target.value)} 
              className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-left" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 mr-1 text-right">رابط تويتر / إكس (Twitter / X)</label>
            <input 
              type="text" 
              placeholder="https://twitter.com/yourhandle" 
              value={twitter} 
              onChange={(e) => setTwitter(e.target.value)} 
              className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-left" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 mr-1 text-right">رابط بنترست (Pinterest)</label>
            <input 
              type="text" 
              placeholder="https://pinterest.com/yourboard" 
              value={pinterest} 
              onChange={(e) => setPinterest(e.target.value)} 
              className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-left" 
            />
          </div>
        </div>

        {saveSuccess && (
          <div className="text-center text-emerald-400 font-extrabold text-xs py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl animate-fade-in">
            ✓ تم حفظ روابط التواصل الاجتماعي وتحديث الأزرار العائمة بنجاح!
          </div>
        )}

        <button 
          onClick={handleSave} 
          className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 cursor-pointer mt-4"
        >
          <Save className="w-5 h-5" />
          <span>حفظ وتطبيق الروابط فوراً</span>
        </button>
      </div>
    </div>
  );
}

// 6. Home Config Manager
function HomeConfigManager() {
  const [config, setConfig] = useState<any>({
    liveCount: 4,
    liveCat: 'all',
    featuredCount: 5,
    featuredCat: 'all',
    popularCount: 5,
    popularCat: 'all',
    ramadanCount: 5,
    ramadanType: 'all',
    gulfCount: 5,
    bollywoodCount: 5,
    turkishCount: 5,
    recipesCount: 3
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const configRef = ref(db, 'home_config');
    return onValue(configRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        setConfig(val);
      }
    });
  }, []);

  const handleSave = () => {
    setSaving(true);
    set(ref(db, 'home_config'), config)
      .then(() => {
        alert('تم حفظ إعدادات الصفحة الرئيسية بنجاح!');
      })
      .catch(err => {
        alert('حدث خطأ أثناء الحفظ: ' + err.message);
      })
      .finally(() => setSaving(false));
  };

  return (
    <div className="space-y-8 text-right" dir="rtl">
      <div>
        <h2 className="text-2xl font-black text-blue-400 mb-2">إعدادات تخصيص الصفحة الرئيسية (Home Config)</h2>
        <p className="text-gray-400 text-sm">تحكم في عدد ومصادر المحتوى المعروض لكل صف وقسم في واجهة المستخدم الرئيسية.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-950/40 p-6 rounded-2xl border border-white/5">
        {/* Live section */}
        <div className="p-4 bg-gray-900/50 border border-white/5 rounded-xl space-y-3">
          <h3 className="font-extrabold text-blue-400 text-sm">📺 قسم الأخبار وقنوات البث المباشر</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">عدد القنوات المعروضة</label>
              <input type="number" min="1" max="20" value={config.liveCount || 4} onChange={(e) => setConfig({ ...config, liveCount: parseInt(e.target.value) || 4 })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-center font-bold" />
            </div>
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">الفئة المعروضة</label>
              <select value={config.liveCat || 'all'} onChange={(e) => setConfig({ ...config, liveCat: e.target.value })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-xs text-center font-bold">
                <option value="all">كل الفئات 🌐</option>
                <option value="news">قنوات الأخبار 📰</option>
                <option value="bein">قنوات beIN Sports 🏟️</option>
                <option value="ssc">قنوات SSC ⚽</option>
                <option value="variety">قنوات منوعة 📺</option>
              </select>
            </div>
          </div>
        </div>

        {/* Featured Section */}
        <div className="p-4 bg-gray-900/50 border border-white/5 rounded-xl space-y-3">
          <h3 className="font-extrabold text-blue-400 text-sm">🎬 قسم المسلسلات المميزة</h3>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">عدد المسلسلات المعروضة</label>
            <input type="number" min="1" max="20" value={config.featuredCount || 5} onChange={(e) => setConfig({ ...config, featuredCount: parseInt(e.target.value) || 5 })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-center font-bold" />
          </div>
        </div>

        {/* Popular Section */}
        <div className="p-4 bg-gray-900/50 border border-white/5 rounded-xl space-y-3">
          <h3 className="font-extrabold text-blue-400 text-sm">🔥 قسم الأكثر مشاهدة</h3>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">عدد المسلسلات المعروضة</label>
            <input type="number" min="1" max="20" value={config.popularCount || 5} onChange={(e) => setConfig({ ...config, popularCount: parseInt(e.target.value) || 5 })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-center font-bold" />
          </div>
        </div>

        {/* Ramadan Section */}
        <div className="p-4 bg-gray-900/50 border border-white/5 rounded-xl space-y-3">
          <h3 className="font-extrabold text-blue-400 text-sm">🌙 قسم مسلسلات رمضان المبارك</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">عدد المسلسلات المعروضة</label>
              <input type="number" min="1" max="20" value={config.ramadanCount || 5} onChange={(e) => setConfig({ ...config, ramadanCount: parseInt(e.target.value) || 5 })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-center font-bold" />
            </div>
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">تصنيف المحتوى رمضان</label>
              <select value={config.ramadanType || 'all'} onChange={(e) => setConfig({ ...config, ramadanType: e.target.value })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-xs text-center font-bold">
                <option value="all">الكل (عربي وأجنبي) 🌐</option>
                <option value="arabic">عربي ويمني فقط 🇸🇦</option>
                <option value="other">تركي وهندي وأجنبي فقط 🌍</option>
              </select>
            </div>
          </div>
        </div>

        {/* Gulf Section */}
        <div className="p-4 bg-gray-900/50 border border-white/5 rounded-xl space-y-3">
          <h3 className="font-extrabold text-blue-400 text-sm">🇰🇼 قسم المسلسلات الخليجية</h3>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">عدد المسلسلات المعروضة</label>
            <input type="number" min="1" max="20" value={config.gulfCount || 5} onChange={(e) => setConfig({ ...config, gulfCount: parseInt(e.target.value) || 5 })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-center font-bold" />
          </div>
        </div>

        {/* Turkish Section */}
        <div className="p-4 bg-gray-900/50 border border-white/5 rounded-xl space-y-3">
          <h3 className="font-extrabold text-blue-400 text-sm">🇹🇷 قسم المسلسلات التركية الجديدة</h3>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">عدد المسلسلات المعروضة</label>
            <input type="number" min="1" max="20" value={config.turkishCount || 5} onChange={(e) => setConfig({ ...config, turkishCount: parseInt(e.target.value) || 5 })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-center font-bold" />
          </div>
        </div>

        {/* Bollywood Section */}
        <div className="p-4 bg-gray-900/50 border border-white/5 rounded-xl space-y-3">
          <h3 className="font-extrabold text-blue-400 text-sm">🍿 قسم أفلام بوليوود</h3>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">عدد الأفلام المعروضة</label>
            <input type="number" min="1" max="20" value={config.bollywoodCount || 5} onChange={(e) => setConfig({ ...config, bollywoodCount: parseInt(e.target.value) || 5 })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-center font-bold" />
          </div>
        </div>

        {/* Recipes Section */}
        <div className="p-4 bg-gray-900/50 border border-white/5 rounded-xl space-y-3">
          <h3 className="font-extrabold text-blue-400 text-sm">🍲 قسم طبخات رمضان</h3>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">عدد الطبخات المعروضة</label>
            <input type="number" min="1" max="20" value={config.recipesCount || 3} onChange={(e) => setConfig({ ...config, recipesCount: parseInt(e.target.value) || 3 })} className="w-full p-2 bg-gray-950 border border-white/5 rounded-lg text-center font-bold" />
          </div>
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 cursor-pointer">
        <Save className="w-5 h-5" />
        <span>{saving ? 'جاري الحفظ...' : 'حفظ كامل التعديلات وإعدادات العرض'}</span>
      </button>
    </div>
  );
}

// Global default categories configuration for seeding
const DEFAULT_CATEGORIES = [
  // Series
  { key: 'yemeni', name: 'مسلسلات يمنية 🇾🇪', type: 'series', badge: 'يمني', icon: 'Tv' },
  { key: 'arabic', name: 'مسلسلات عربية وسورية 🇸🇦', type: 'series', badge: 'عربي', icon: 'Tv' },
  { key: 'egyptian', name: 'مسلسلات مصرية 🇪🇬', type: 'series', badge: 'مصري', icon: 'Tv' },
  { key: 'turkish', name: 'مسلسلات تركية مدبلجة 🇹🇷', type: 'series', badge: 'تركي', icon: 'Tv' },
  { key: 'indian', name: 'مسلسلات هندية مترجمة 🇮🇳', type: 'series', badge: 'هندي', icon: 'Tv' },
  { key: 'foreign', name: 'مسلسلات أجنبية 🇺🇸', type: 'series', badge: 'أجنبي', icon: 'Tv' },
  { key: 'ramadan', name: 'مسلسلات رمضان المبارك 🌙', type: 'series', badge: 'رمضان', icon: 'Tv' },
  { key: 'gulf', name: 'مسلسلات خليجية 🇰🇼', type: 'series', badge: 'خليجي', icon: 'Tv' },
  // Movies
  { key: 'arabic_movies', name: 'أفلام عربية 🍿', type: 'movies', badge: 'عربي', icon: 'Film' },
  { key: 'foreign_movies', name: 'أفلام أجنبية 🎬', type: 'movies', badge: 'أجنبي', icon: 'Film' },
  { key: 'turkish_movies', name: 'أفلام تركية 🇹🇷', type: 'movies', badge: 'تركي', icon: 'Film' },
  { key: 'indian_movies', name: 'أفلام هندية 🇮🇳', type: 'movies', badge: 'هندي', icon: 'Film' },
  // Others
  { key: 'programs', name: 'برامج تلفزيونية 📺', type: 'others', badge: 'برامج', icon: 'Tv' },
  { key: 'anime', name: 'مسلسلات وأفلام أنمي ⚡', type: 'others', badge: 'أنمي', icon: 'Zap' },
  { key: 'wrestling', name: 'عروض مصارعة حرة 💪', type: 'others', badge: 'مصارعة', icon: 'Sword' },
  { key: 'recipes', name: 'طبخات رمضان المبارك 🍳', type: 'others', badge: 'طبخ', icon: 'Smile' },
  // Live Packets
  { key: 'news', name: 'قنوات الأخبار 📰', type: 'live', badge: 'أخبار', icon: 'MonitorPlay' },
  { key: 'bein', name: 'قنوات beIN 🏟️', type: 'live', badge: 'beIN', icon: 'MonitorPlay' },
  { key: 'ssc', name: 'قنوات SSC ⚽', type: 'live', badge: 'SSC', icon: 'MonitorPlay' },
  { key: 'sports', name: 'قنوات رياضية 🎽', type: 'live', badge: 'رياضة', icon: 'MonitorPlay' },
  { key: 'documentary', name: 'قنوات وثائقية 🎬', type: 'live', badge: 'وثائقي', icon: 'MonitorPlay' },
  { key: 'kids', name: 'قنوات أطفال 🎈', type: 'live', badge: 'أطفال', icon: 'MonitorPlay' },
  { key: 'variety', name: 'قنوات منوعة 📺', type: 'live', badge: 'منوع', icon: 'MonitorPlay' }
];

// 6. Categories Manager
function CategoriesManager() {
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('series'); // series, movies, others, live
  const [badge, setBadge] = useState('');
  const [icon, setIcon] = useState('Tv');
  const [editingKey, setEditingKey] = useState<string | null>(null);

  useEffect(() => {
    const categoriesRef = ref(db, 'categories');
    return onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        // Automatically seed default categories if none exist in the database!
        const initialMap: Record<string, any> = {};
        DEFAULT_CATEGORIES.forEach((cat) => {
          initialMap[cat.key] = cat;
        });
        set(categoriesRef, initialMap);
        return;
      }
      const list = Object.entries(data).map(([k, v]) => ({ key: k, ...v as any }));
      setCategoriesList(list);
    });
  }, []);

  const handleSave = () => {
    if (!name || !key) return alert('الرجاء إدخال اسم القسم والرمز التعريفي الفريد');
    const sanitizedKey = key.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!sanitizedKey) return alert('الرمز التعريفي يجب أن يحتوي على أحرف إنجليزية وأرقام فقط');
    
    const catData = { key: sanitizedKey, name, type, badge, icon };
    
    if (editingKey) {
      // Editing an existing category
      if (editingKey !== sanitizedKey) {
        remove(ref(db, `categories/${editingKey}`));
      }
      set(ref(db, `categories/${sanitizedKey}`), catData)
        .then(() => alert('تم تعديل القسم بنجاح!'))
        .catch((e) => alert('خطأ أثناء التعديل: ' + e.message));
      setEditingKey(null);
    } else {
      // Adding a new category
      set(ref(db, `categories/${sanitizedKey}`), catData)
        .then(() => alert('تم إضافة القسم بنجاح!'))
        .catch((e) => alert('خطأ أثناء الإضافة: ' + e.message));
    }
    setKey('');
    setName('');
    setBadge('');
    setIcon('Tv');
  };

  const handleDelete = (catKey: string) => {
    if (confirm(`هل أنت متأكد من حذف هذا القسم "${catKey}"؟\nسيؤثر هذا على تصنيف المحتوى المرتبط به.`)) {
      remove(ref(db, `categories/${catKey}`))
        .then(() => alert('تم حذف القسم بنجاح!'))
        .catch((e) => alert('خطأ أثناء الحذف: ' + e.message));
    }
  };

  return (
    <div className="space-y-8 text-right" dir="rtl">
      <div>
        <h2 className="text-2xl font-black text-blue-400 mb-2 font-sans">إدارة أقسام وتصنيفات التطبيق 📁</h2>
        <p className="text-gray-400 text-sm">أضف أقساماً جديدة، عدلها، أو احذفها. سيتم مزامنة الأقسام فورا مع الواجهة الرئيسية وصفحة التصنيف.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-950/40 p-6 rounded-2xl border border-white/5">
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">الرمز التعريفي الفريد (ID / Slug)</label>
          <input 
            type="text" 
            disabled={!!editingKey}
            placeholder="مثال: gulf (باللغة الإنجليزية بدون مسافات)" 
            value={key} 
            onChange={(e) => setKey(e.target.value)} 
            className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-left font-mono" 
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">اسم القسم المعروض للمستخدمين</label>
          <input 
            type="text" 
            placeholder="مثال: مسلسلات خليجية" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right font-bold" 
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">نوع القسم الأساسي (المجموعة الرئيسية)</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right text-gray-300 font-bold">
            <option value="series">🎬 المسلسلات (Series)</option>
            <option value="movies">🍿 الأفلام السينمائية (Movies)</option>
            <option value="others">📺 منوعات: أنمي وبرامج ومصارعة (Others)</option>
            <option value="live">🔴 البث المباشر والقنوات (Live Channels)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">شارة مميزة أو ملصق (Badge - اختياري)</label>
          <input 
            type="text" 
            placeholder="مثال: جديد 🆕 أو حصري ⭐" 
            value={badge} 
            onChange={(e) => setBadge(e.target.value)} 
            className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right" 
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-bold text-gray-400 mb-2 mr-1">أيقونة القسم (Lucide Icon Name - اختياري)</label>
          <select value={icon} onChange={(e) => setIcon(e.target.value)} className="w-full p-3.5 bg-gray-900 border border-white/5 rounded-xl outline-none focus:border-blue-500 transition-all text-right text-gray-300">
            <option value="Tv">شاشة تلفاز (Tv)</option>
            <option value="Film">بكرة فيلم (Film)</option>
            <option value="MonitorPlay">شاشة بث (MonitorPlay)</option>
            <option value="Zap">صاعقة البرق (Zap - للأنمي)</option>
            <option value="Sword">سيف قتال (Sword - للمصارعة)</option>
            <option value="Smile">وجه مبتسم (Smile - للطبخ/الكوميديا)</option>
            <option value="Sparkles">بريق نجوم (Sparkles)</option>
          </select>
        </div>

        <button onClick={handleSave} className="col-span-2 py-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 cursor-pointer mt-2">
          <Save className="w-5 h-5" />
          <span>{editingKey ? 'تحديث القسم الحالي' : 'إضافة وتطبيق قسم جديد'}</span>
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold border-b border-white/5 pb-2">الأقسام الحالية ({categoriesList.length})</h3>
        
        {['series', 'movies', 'others', 'live'].map((secType) => {
          const groupList = categoriesList.filter((c) => c.type === secType);
          if (groupList.length === 0) return null;
          
          const sectionTitle = secType === 'series' ? 'عالم المسلسلات' : secType === 'movies' ? 'عالم الأفلام' : secType === 'live' ? 'باقات البث المباشر' : 'المحتوى المتنوع والمنوعات';
          
          return (
            <div key={secType} className="space-y-3 pt-2">
              <h4 className="text-sm font-black text-blue-400 mr-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                {sectionTitle} ({groupList.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {groupList.map((c) => (
                  <div key={c.key} className="bg-gray-950 p-4 rounded-2xl border border-white/5 flex flex-col justify-between hover:border-blue-500/20 transition-all">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/10 px-2 py-0.5 rounded font-mono">
                          ID: {c.key}
                        </span>
                        {c.badge && (
                          <span className="text-[9px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-extrabold">
                            {c.badge}
                          </span>
                        )}
                      </div>
                      <h4 className="font-extrabold text-sm text-gray-200">{c.name}</h4>
                    </div>
                    <div className="flex gap-2 border-t border-white/5 pt-3 mt-4 justify-end">
                      <button 
                        onClick={() => {
                          setEditingKey(c.key);
                          setKey(c.key);
                          setName(c.name);
                          setType(c.type || 'series');
                          setBadge(c.badge || '');
                          setIcon(c.icon || 'Tv');
                        }}
                        className="px-3 py-1.5 bg-gray-900 hover:bg-blue-600 hover:text-white border border-white/5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" /> تعديل
                      </button>
                      <button onClick={() => handleDelete(c.key)} className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer">
                        <Trash2 className="w-3 h-3" /> حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
