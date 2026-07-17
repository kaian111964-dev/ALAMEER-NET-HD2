import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Save, X, Film, Tv, Radio, UtensilsCrossed, 
  Layers, Settings, Play, Database, FileText, CheckCircle, AlertCircle,
  Eye, HelpCircle, Star, PlusCircle, Trash, MoveUp, MoveDown, Info, Users
} from 'lucide-react';
import { Show, LiveChannel, RamadanRecipe, RadioStation, Season, Episode } from '../types';
import { LocalDB } from '../lib/db';

interface AdminDashboardProps {
  onDataChange: () => void;
  onClose: () => void;
}

export default function AdminDashboard({ onDataChange, onClose }: AdminDashboardProps) {
  const [activeSection, setActiveSection] = useState<'shows' | 'movies' | 'slides' | 'channels' | 'radio' | 'recipes' | 'turkish-shows' | 'featured-shows' | 'users'>('shows');
  
  // States loaded from local DB
  const [shows, setShows] = useState<Show[]>(() => LocalDB.getShows());
  const [slides, setSlides] = useState<Show[]>(() => LocalDB.getSlides());
  const [channels, setChannels] = useState<LiveChannel[]>(() => LocalDB.getChannels());
  const [stations, setStations] = useState<RadioStation[]>(() => LocalDB.getStations());
  const [recipes, setRecipes] = useState<RamadanRecipe[]>(() => LocalDB.getRecipes());

  // User Management states
  const [usersList, setUsersList] = useState<Record<string, any>>({});
  const [editingUserKey, setEditingUserKey] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [newUser, setNewUser] = useState<any>({
    username: '',
    email: '',
    password: '',
    macAddress: '',
    isAdmin: false
  });

  // Load registered users on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('almalaki_registered_users');
      if (stored) {
        setUsersList(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Error loading registered users:', e);
    }
  }, []);

  const saveUsersList = (updated: Record<string, any>) => {
    setUsersList(updated);
    localStorage.setItem('almalaki_registered_users', JSON.stringify(updated));
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const emailKey = newUser.email.toLowerCase().trim();
    if (!emailKey) return;

    const updated = {
      ...usersList,
      [emailKey]: {
        username: newUser.username,
        email: newUser.email,
        password: newUser.password,
        macAddress: newUser.macAddress,
        isAdmin: newUser.isAdmin,
        isGuest: false,
        createdAt: new Date().toISOString()
      }
    };
    saveUsersList(updated);
    setNewUser({ username: '', email: '', password: '', macAddress: '', isAdmin: false });
    setIsAddingNew(false);
  };

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserKey) return;

    const updated = {
      ...usersList,
      [editingUserKey]: {
        ...usersList[editingUserKey],
        username: editingUser.username,
        password: editingUser.password,
        macAddress: editingUser.macAddress,
        isAdmin: editingUser.isAdmin
      }
    };
    saveUsersList(updated);
    setEditingUserKey(null);
    setEditingUser(null);
  };

  const handleDeleteUser = (key: string) => {
    if (confirm('هل أنت متأكد من رغبتك في حذف هذا المشترك نهائياً؟')) {
      const updated = { ...usersList };
      delete updated[key];
      saveUsersList(updated);
    }
  };

  // Form Editing states
  const [editingShow, setEditingShow] = useState<Partial<Show> | null>(null);
  const [editingChannel, setEditingChannel] = useState<Partial<LiveChannel> | null>(null);
  const [editingStation, setEditingStation] = useState<Partial<RadioStation> | null>(null);
  const [editingRecipe, setEditingRecipe] = useState<Partial<RamadanRecipe> | null>(null);
  const [editingSlide, setEditingSlide] = useState<Partial<Show> | null>(null);
  const [slideSourceType, setSlideSourceType] = useState<'link' | 'custom'>('link');
  const [linkContentType, setLinkContentType] = useState<'مسلسل' | 'فيلم' | 'راديو' | 'بث مباشر'>('مسلسل');

  // New item defaults
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const triggerToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(''), 4000);
    } else {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  const reloadAll = () => {
    setShows(LocalDB.getShows());
    setSlides(LocalDB.getSlides());
    setChannels(LocalDB.getChannels());
    setStations(LocalDB.getStations());
    setRecipes(LocalDB.getRecipes());
    onDataChange();
  };

  // ==========================================
  // SHOWS / MOVIES CRUD
  // ==========================================
  const handleSaveShow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShow?.title || !editingShow?.image || !editingShow?.description) {
      triggerToast('الرجاء تعبئة الحقول الأساسية (العنوان، الصورة، والوصف)', true);
      return;
    }

    const showType = editingShow.type || (activeSection === 'shows' || activeSection === 'turkish-shows' || activeSection === 'featured-shows' ? 'مسلسل' : 'فيلم');
    const calculatedEpisodesCount = showType === 'مسلسل'
      ? ((editingShow.seasons || []).reduce((acc, s) => acc + s.episodes.length, 0) || Number(editingShow.episodesCount) || 30)
      : undefined;

    const finalShow: Show = {
      id: editingShow.id || `show_${Date.now()}`,
      title: editingShow.title,
      type: showType,
      category: editingShow.category || 'عام',
      year: Number(editingShow.year) || new Date().getFullYear(),
      rating: Number(editingShow.rating) || 8.5,
      image: editingShow.image,
      description: editingShow.description,
      tag: editingShow.tag || undefined,
      isFeatured: editingShow.isFeatured,
      episodesCount: calculatedEpisodesCount,
      videoUrl: editingShow.videoUrl || undefined,
      seasons: showType === 'مسلسل' ? (editingShow.seasons || []) : undefined,
      showBadge: editingShow.showBadge || false,
      badgeText: editingShow.badgeText || undefined,
      badgeColor: editingShow.badgeColor || undefined,
    };

    if (shows.some(s => s.id === finalShow.id)) {
      LocalDB.updateShow(finalShow);
      triggerToast('تم تحديث بيانات العمل بنجاح!');
    } else {
      LocalDB.addShow(finalShow);
      triggerToast('تمت إضافة العمل الجديد بنجاح!');
    }

    setEditingShow(null);
    setIsAddingNew(false);
    reloadAll();
  };

  const handleDeleteShow = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العمل؟ سيتم حذفه من كافة التصنيفات والسلايدر.')) {
      LocalDB.deleteShow(id);
      triggerToast('تم حذف العمل بنجاح!');
      reloadAll();
    }
  };

  // ==========================================
  // SLIDES CRUD
  // ==========================================
  const handleToggleSlide = (show: Show) => {
    const isAlreadySlide = slides.some(s => s.id === show.id);
    let updatedSlides = [...slides];
    
    if (isAlreadySlide) {
      updatedSlides = updatedSlides.filter(s => s.id !== show.id);
      triggerToast('تمت إزالة العمل من السلايدر الرئيسي');
    } else {
      if (slides.length >= 6) {
        if (!window.confirm('يُنصح بعدم تجاوز 6 سلايدات للمحافظة على أداء ومظهر المنصة، هل تود الإضافة على أي حال؟')) {
          return;
        }
      }
      updatedSlides.push(show);
      triggerToast('تمت إضافة العمل إلى السلايدر بنجاح!');
    }
    
    LocalDB.saveSlides(updatedSlides);
    reloadAll();
  };

  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide?.title || !editingSlide?.image) {
      triggerToast('الرجاء إدخال عنوان السلايدر ورابط الصورة', true);
      return;
    }

    const finalSlide: Show = {
      id: editingSlide.id || `slide_${Date.now()}`,
      title: editingSlide.title,
      type: editingSlide.type || 'إعلان',
      category: editingSlide.category || 'إعلان مخصص',
      year: Number(editingSlide.year) || new Date().getFullYear(),
      rating: Number(editingSlide.rating) || 9.5,
      image: editingSlide.image,
      description: editingSlide.description || '',
      targetId: editingSlide.targetId,
      targetType: editingSlide.targetType,
      buttonText: editingSlide.buttonText,
      buttonUrl: editingSlide.buttonUrl,
    };

    let updatedSlides = [...slides];
    const existingIndex = updatedSlides.findIndex(s => s.id === finalSlide.id);
    if (existingIndex !== -1) {
      updatedSlides[existingIndex] = finalSlide;
      triggerToast('تم تحديث السلايدر بنجاح!');
    } else {
      if (slides.length >= 8) {
        if (!window.confirm('يُنصح بعدم تجاوز 8 سلايدات للمحافظة على مظهر المنصة، هل تود الإضافة على أي حال؟')) {
          return;
        }
      }
      updatedSlides.push(finalSlide);
      triggerToast('تمت إضافة السلايدر بنجاح!');
    }

    LocalDB.saveSlides(updatedSlides);
    setEditingSlide(null);
    setIsAddingNew(false);
    reloadAll();
  };

  const handleDeleteSlide = (id: string) => {
    if (window.confirm('هل تود إزالة هذا السلايدر؟')) {
      const updatedSlides = slides.filter(s => s.id !== id);
      LocalDB.saveSlides(updatedSlides);
      triggerToast('تمت إزالة السلايدر بنجاح!');
      reloadAll();
    }
  };

  // ==========================================
  // CHANNELS CRUD
  // ==========================================
  const handleSaveChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChannel?.title || !editingChannel?.image) {
      triggerToast('الرجاء إدخال اسم القناة وصورتها', true);
      return;
    }

    const finalChannel: LiveChannel = {
      id: editingChannel.id || `live_${Date.now()}`,
      title: editingChannel.title,
      description: editingChannel.description || 'بث مباشر حي ومستمر بدقة عالية.',
      image: editingChannel.image,
      isLive: editingChannel.isLive !== undefined ? editingChannel.isLive : true,
      viewersCount: editingChannel.viewersCount || '1.5K',
      streamUrl: editingChannel.streamUrl || undefined,
      programGuide: editingChannel.programGuide || [
        { time: '14:00', title: 'برنامج المنوعات الرمضاني' },
        { time: '17:00', title: 'حديث المساء والاستوديو' }
      ]
    };

    if (channels.some(c => c.id === finalChannel.id)) {
      LocalDB.updateChannel(finalChannel);
      triggerToast('تم تحديث بيانات القناة بنجاح!');
    } else {
      LocalDB.addChannel(finalChannel);
      triggerToast('تمت إضافة القناة الجديدة بنجاح!');
    }

    setEditingChannel(null);
    setIsAddingNew(false);
    reloadAll();
  };

  const handleDeleteChannel = (id: string) => {
    if (window.confirm('هل تود حذف هذه القناة؟')) {
      LocalDB.deleteChannel(id);
      triggerToast('تم حذف القناة بنجاح!');
      reloadAll();
    }
  };

  // ==========================================
  // RADIO CRUD
  // ==========================================
  const handleSaveStation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStation?.title || !editingStation?.frequency) {
      triggerToast('الرجاء إدخال اسم الإذاعة والتردد', true);
      return;
    }

    const finalStation: RadioStation = {
      id: editingStation.id || `radio_${Date.now()}`,
      title: editingStation.title,
      frequency: editingStation.frequency,
      image: editingStation.image || 'https://public.readdy.ai/ai/img_res/6ae2b1fab57ddc0a2fcc089d6e0f6de6.jpg',
      description: editingStation.description || 'بث إذاعي مباشر.',
      streamUrl: editingStation.streamUrl || undefined
    };

    if (stations.some(s => s.id === finalStation.id)) {
      LocalDB.updateStation(finalStation);
      triggerToast('تم تحديث الإذاعة بنجاح!');
    } else {
      LocalDB.addStation(finalStation);
      triggerToast('تمت إضافة الإذاعة بنجاح!');
    }

    setEditingStation(null);
    setIsAddingNew(false);
    reloadAll();
  };

  const handleDeleteStation = (id: string) => {
    if (window.confirm('هل تود حذف هذه الإذاعة؟')) {
      LocalDB.deleteStation(id);
      triggerToast('تم حذف الإذاعة بنجاح!');
      reloadAll();
    }
  };

  // ==========================================
  // RECIPES CRUD
  // ==========================================
  const handleSaveRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecipe?.title || !editingRecipe?.image) {
      triggerToast('الرجاء إدخال اسم الطبخة وصورتها', true);
      return;
    }

    const finalRecipe: RamadanRecipe = {
      id: editingRecipe.id || `recipe_${Date.now()}`,
      title: editingRecipe.title,
      description: editingRecipe.description || 'طبخة رمضانية شهية من مطبخنا.',
      image: editingRecipe.image,
      time: editingRecipe.time || '30 دقيقة',
      ingredients: editingRecipe.ingredients || ['مكونات اختيارية حسب الرغبة'],
      steps: editingRecipe.steps || ['الخطوة الأولى للتحضير والتقديم السريع.']
    };

    if (recipes.some(r => r.id === finalRecipe.id)) {
      LocalDB.updateRecipe(finalRecipe);
      triggerToast('تم تحديث الطبخة بنجاح!');
    } else {
      LocalDB.addRecipe(finalRecipe);
      triggerToast('تمت إضافة الطبخة بنجاح!');
    }

    setEditingRecipe(null);
    setIsAddingNew(false);
    reloadAll();
  };

  const handleDeleteRecipe = (id: string) => {
    if (window.confirm('هل تود حذف هذه الوصفة؟')) {
      LocalDB.deleteRecipe(id);
      triggerToast('تم حذف الوصفة بنجاح!');
      reloadAll();
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 p-4 md:p-8">
      {/* Toast notifications */}
      <div className="fixed top-20 left-4 z-[250] space-y-2 max-w-sm">
        {successMsg && (
          <div className="flex items-center gap-2 bg-emerald-950 border border-emerald-500/30 text-emerald-400 p-4 rounded-lg shadow-xl animate-bounce">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-xs font-bold leading-none">{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="flex items-center gap-2 bg-rose-950 border border-rose-500/30 text-rose-400 p-4 rounded-lg shadow-xl animate-pulse">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-xs font-bold leading-none">{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#151D30] rounded-2xl p-6 border border-gray-800 gap-4">
          <div>
            <div className="flex items-center gap-2 text-primary font-bold text-sm mb-1">
              <Database className="w-4 h-4" />
              <span>إدارة المحتوى وقاعدة البيانات المحلية</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">لوحة التحكم الفخمة</h1>
            <p className="text-xs text-gray-400 mt-1">
              أهلاً بك يا مدير النظام. يمكنك تعديل، حذف، وإضافة كافة المسلسلات والطبخات والسلايدر والقنوات التلفزيونية في قاعدة البيانات فورا ومحليا.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="bg-gray-800 hover:bg-gray-700 text-white text-xs px-5 py-2.5 rounded-lg border border-gray-700 font-bold transition-all cursor-pointer flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            <span>إغلاق لوحة التحكم</span>
          </button>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {[
            { label: 'السلايدر الرئيسي', value: slides.length, sub: 'معروض بالرئيسية', icon: Layers, color: 'text-amber-400' },
            { label: 'الأعمال الفنية', value: shows.length, sub: 'أفلام ومسلسلات', icon: Film, color: 'text-rose-400' },
            { label: 'القنوات الحية', value: channels.length, sub: 'بث مباشر', icon: Tv, color: 'text-sky-400' },
            { label: 'الإذاعات الصوتية', value: stations.length, sub: 'راديو مباشر', icon: Radio, color: 'text-emerald-400' },
            { label: 'طبخات رمضان', value: recipes.length, sub: 'سفرة الإفطار', icon: UtensilsCrossed, color: 'text-purple-400' },
            { label: 'المشتركون والعملاء', value: Object.keys(usersList).length, sub: 'مسجلون بالنظام', icon: Users, color: 'text-blue-400' }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-[#151D30]/60 p-4 rounded-xl border border-gray-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 block mb-0.5">{stat.label}</span>
                  <span className="text-xl md:text-2xl font-black text-white">{stat.value}</span>
                  <span className="text-[9px] text-gray-500 block mt-0.5">{stat.sub}</span>
                </div>
                <Icon className={`w-8 h-8 opacity-20 ${stat.color}`} />
              </div>
            );
          })}
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Navigation Sidebar */}
          <div className="lg:col-span-1 bg-[#151D30] rounded-xl border border-gray-800 p-4 space-y-2 h-fit">
            <h3 className="text-xs font-bold text-gray-400 px-2 pb-3 border-b border-gray-800/60 mb-3">أقسام المحتوى</h3>
            {[
              { id: 'shows', label: 'إدارة المسلسلات', icon: Tv, count: shows.filter(s => s.type === 'مسلسل').length },
              { id: 'turkish-shows', label: 'المسلسلات التركية', icon: Tv, count: shows.filter(s => s.type === 'مسلسل' && (s.category.includes('تركي') || s.tag?.includes('تركي') || s.id.startsWith('turkish') || s.category.includes('تركيا'))).length },
              { id: 'featured-shows', label: 'المسلسلات المميزة', icon: Star, count: shows.filter(s => s.isFeatured === true || (s.isFeatured !== false && (s.tag === 'مميز' || s.category.includes('مميز') || s.id.startsWith('featured')))).length },
              { id: 'movies', label: 'إدارة الأفلام', icon: Film, count: shows.filter(s => s.type === 'فيلم').length },
              { id: 'slides', label: 'التحكم في السلايدر', icon: Layers, count: slides.length },
              { id: 'channels', label: 'البث المباشر (القنوات)', icon: Tv, count: channels.length },
              { id: 'radio', label: 'إذاعات الراديو', icon: Radio, count: stations.length },
              { id: 'recipes', label: 'المطبخ والطبخات', icon: UtensilsCrossed, count: recipes.length },
              { id: 'users', label: 'إدارة المشتركين', icon: Users, count: Object.keys(usersList).length }
            ].map((sec) => {
              const Icon = sec.icon;
              return (
                <button
                  key={sec.id}
                  onClick={() => {
                    setActiveSection(sec.id as any);
                    setEditingShow(null);
                    setEditingChannel(null);
                    setEditingStation(null);
                    setEditingRecipe(null);
                    setEditingSlide(null);
                    setIsAddingNew(false);
                  }}
                  className={`w-full text-right px-4 py-3 rounded-lg text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    activeSection === sec.id 
                      ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                      : 'hover:bg-gray-800/50 text-gray-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{sec.label}</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] rounded-full font-black ${
                    activeSection === sec.id ? 'bg-white/20 text-white' : 'bg-gray-800 text-gray-400'
                  }`}>{sec.count}</span>
                </button>
              );
            })}
          </div>

          {/* Core Content Editor Panel */}
          <div className="lg:col-span-3 bg-[#151D30] rounded-xl border border-gray-800 p-5 min-h-[400px]">
            
            {/* Action Header block */}
            <div className="flex justify-between items-center pb-4 border-b border-gray-800/80 mb-5">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>إدارة القسم: </span>
                <span className="text-primary font-black">
                  {activeSection === 'shows' && 'المسلسلات التلفزيونية'}
                  {activeSection === 'turkish-shows' && 'المسلسلات التركية'}
                  {activeSection === 'featured-shows' && 'المسلسلات والأعمال المميزة'}
                  {activeSection === 'movies' && 'الأفلام السينمائية'}
                  {activeSection === 'slides' && 'محتوى السلايدر الرئيسي'}
                  {activeSection === 'channels' && 'البث المباشر وقنوات التلفاز'}
                  {activeSection === 'radio' && 'المحطات الإذاعية الحية'}
                  {activeSection === 'recipes' && 'أطباق ومشروبات رمضان'}
                  {activeSection === 'users' && 'حسابات المشتركين والأعضاء'}
                </span>
              </h2>

              {/* Show add button (except slide because slide chooses from existing shows) */}
              {!editingShow && !editingChannel && !editingStation && !editingRecipe && !editingSlide && !editingUser && !isAddingNew && (
                <button
                  onClick={() => {
                    setIsAddingNew(true);
                    if (activeSection === 'shows') setEditingShow({ type: 'مسلسل', rating: 9.0, year: 2026, episodesCount: 0, seasons: [] });
                    if (activeSection === 'turkish-shows') setEditingShow({ type: 'مسلسل', category: 'دراما تركية', tag: 'تركي', rating: 9.3, year: 2026, episodesCount: 0, seasons: [] });
                    if (activeSection === 'featured-shows') setEditingShow({ type: 'مسلسل', isFeatured: true, rating: 9.5, year: 2026, episodesCount: 0, seasons: [] });
                    if (activeSection === 'movies') setEditingShow({ type: 'فيلم', rating: 9.0, year: 2026 });
                    if (activeSection === 'channels') setEditingChannel({ isLive: true, viewersCount: '3.4K' });
                    if (activeSection === 'radio') setEditingStation({ frequency: '99.9 FM' });
                    if (activeSection === 'recipes') setEditingRecipe({ time: '35 دقيقة', ingredients: ['مكون 1'], steps: ['خطوة 1'] });
                    if (activeSection === 'users') setNewUser({ username: '', email: '', password: '', macAddress: '', isAdmin: false });
                    if (activeSection === 'slides') {
                      setEditingSlide({ 
                        title: '', 
                        description: '', 
                        image: '', 
                        category: 'إعلان جديد', 
                        type: 'إعلان', 
                        rating: 9.5, 
                        year: new Date().getFullYear(),
                        buttonText: 'شاهد الآن'
                      });
                      setSlideSourceType('link');
                    }
                  }}
                  className="bg-primary hover:bg-opacity-90 text-white text-xs px-4 py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-primary/10"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة جديد</span>
                </button>
              )}
            </div>

            {/* ========================================================================= */}
            {/* SUBSECTION: SHOWS / MOVIES (CRUD) */}
            {/* ========================================================================= */}
            {(activeSection === 'shows' || activeSection === 'turkish-shows' || activeSection === 'featured-shows' || activeSection === 'movies') && (
              <div>
                {/* Form Editor View */}
                {(editingShow || isAddingNew) ? (
                  <form onSubmit={handleSaveShow} className="space-y-4">
                    <h3 className="text-sm font-bold text-primary pb-2 border-b border-gray-800">
                      {isAddingNew 
                        ? (activeSection === 'turkish-shows' ? 'إضافة مسلسل تركي جديد' : activeSection === 'featured-shows' ? 'إضافة عمل مميز جديد' : activeSection === 'shows' ? 'إضافة مسلسل جديد' : 'إضافة فيلم سينمائي جديد') 
                        : (activeSection === 'movies' ? `تعديل الفيلم: ${editingShow?.title || ''}` : `تعديل المسلسل: ${editingShow?.title || ''}`)}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Title */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">العنوان <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingShow?.title || ''}
                          onChange={(e) => setEditingShow({ ...editingShow, title: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder={activeSection === 'shows' ? "مثال: شباب البومب 12" : "مثال: الحريفة"}
                        />
                      </div>

                      {/* Category */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">التصنيف والوسوم</label>
                        <input
                          type="text"
                          value={editingShow?.category || ''}
                          onChange={(e) => setEditingShow({ ...editingShow, category: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: دراما، رومانسي، كوميدي، عائلي"
                        />
                      </div>

                      {/* Year */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">سنة الإنتاج</label>
                        <input
                          type="number"
                          value={editingShow?.year || ''}
                          onChange={(e) => setEditingShow({ ...editingShow, year: Number(e.target.value) })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                        />
                      </div>

                      {/* Rating */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">التقييم (من 10)</label>
                        <input
                          type="number"
                          step="0.1"
                          max="10"
                          value={editingShow?.rating || ''}
                          onChange={(e) => setEditingShow({ ...editingShow, rating: Number(e.target.value) })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                        />
                      </div>

                      {/* Badge Tag */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">شارة مميزة (شريط زاوي على البوستر)</label>
                        <input
                          type="text"
                          value={editingShow?.tag || ''}
                          onChange={(e) => setEditingShow({ ...editingShow, tag: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: جديد، حصري، ترند"
                        />
                      </div>

                      {/* Badge Configuration (للمسلسلات والافلام) */}
                      <div className="flex flex-col gap-2 p-3 bg-gray-950/60 rounded-lg border border-gray-800/80 md:col-span-2">
                        <span className="text-[11px] font-bold text-amber-400">التحكم في لافتة العرض (مثال: مدبلج / مترجم)</span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="flex items-center gap-2 pt-2">
                            <input
                              type="checkbox"
                              id="showBadge"
                              checked={editingShow?.showBadge || false}
                              onChange={(e) => setEditingShow({ ...editingShow, showBadge: e.target.checked })}
                              className="w-4 h-4 rounded text-primary bg-gray-900 border-gray-800 focus:ring-primary focus:ring-offset-gray-950 cursor-pointer"
                            />
                            <label htmlFor="showBadge" className="text-[11px] font-medium text-gray-300 cursor-pointer select-none">تفعيل عرض اللافتة</label>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-semibold text-gray-400">نص اللافتة</label>
                            <input
                              type="text"
                              value={editingShow?.badgeText || ''}
                              onChange={(e) => setEditingShow({ ...editingShow, badgeText: e.target.value })}
                              placeholder="مثال: مدبلج، مترجم، جديد"
                              disabled={!editingShow?.showBadge}
                              className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2 text-white outline-none disabled:opacity-40 disabled:cursor-not-allowed"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-semibold text-gray-400">لون اللافتة</label>
                            <select
                              value={editingShow?.badgeColor || 'rose'}
                              onChange={(e) => setEditingShow({ ...editingShow, badgeColor: e.target.value })}
                              disabled={!editingShow?.showBadge}
                              className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2 text-white outline-none disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <option value="rose">أحمر (Rose)</option>
                              <option value="blue">أزرق (Blue)</option>
                              <option value="emerald">أخضر (Emerald)</option>
                              <option value="amber">ذهبي (Amber)</option>
                              <option value="purple">بنفسجي (Purple)</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Featured Show Toggle (عمل مميز) */}
                      <div className="flex flex-col gap-2 p-3 bg-gray-950/60 rounded-lg border border-gray-800/80 md:col-span-2">
                        <span className="text-[11px] font-bold text-primary">التحكم في العرض المميز</span>
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="checkbox"
                            id="isFeatured"
                            checked={editingShow?.isFeatured || false}
                            onChange={(e) => setEditingShow({ ...editingShow, isFeatured: e.target.checked })}
                            className="w-4 h-4 rounded text-primary bg-gray-900 border-gray-800 focus:ring-primary focus:ring-offset-gray-950 cursor-pointer"
                          />
                          <label htmlFor="isFeatured" className="text-[11px] font-medium text-gray-300 cursor-pointer select-none">
                            تمكين عرض هذا العمل في قسم "المسلسلات والأعمال المميزة" في الواجهة الرئيسية
                          </label>
                        </div>
                      </div>

                      {/* Video Stream URL for Film ONLY */}
                      {activeSection === 'movies' && (
                        <div className="flex flex-col gap-1 md:col-span-1">
                          <label className="text-[11px] font-bold text-gray-400">رابط الفيديو المباشر للفيلم <span className="text-rose-500">*</span></label>
                          <input
                            type="text"
                            required
                            value={editingShow?.videoUrl || ''}
                            onChange={(e) => setEditingShow({ ...editingShow, videoUrl: e.target.value })}
                            className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                            placeholder="مثال: https://www.youtube.com/watch?v=... أو رابط فيديو مباشر MP4"
                          />
                        </div>
                      )}

                      {/* Image Thumbnail Link */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">رابط بوستر / صورة العرض <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingShow?.image || ''}
                          onChange={(e) => setEditingShow({ ...editingShow, image: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                          placeholder="أدخل رابط صورة العرض المباشر على الويب"
                        />
                      </div>

                      {/* Description */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">الوصف وملخص القصة <span className="text-rose-500">*</span></label>
                        <textarea
                          required
                          rows={3}
                          value={editingShow?.description || ''}
                          onChange={(e) => setEditingShow({ ...editingShow, description: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none resize-none leading-relaxed"
                          placeholder="أدخل ملخص قصة العمل الفني والأبطال والصراعات المحفزة للمشاهدة..."
                        />
                      </div>

                      {/* Featured (مميز) Toggle */}
                      <div className="flex items-center gap-3 bg-gray-900/40 border border-gray-800 p-3 rounded-lg md:col-span-2">
                        <input
                          type="checkbox"
                          id="isFeaturedToggle"
                          checked={editingShow?.isFeatured || false}
                          onChange={(e) => setEditingShow({ ...editingShow, isFeatured: e.target.checked })}
                          className="w-4.5 h-4.5 text-primary bg-gray-950 border-gray-800 rounded focus:ring-primary focus:ring-2 cursor-pointer"
                        />
                        <label htmlFor="isFeaturedToggle" className="text-xs font-bold text-gray-300 cursor-pointer flex flex-col">
                          <span className="text-amber-400 font-extrabold flex items-center gap-1">★ تمييز هذا العمل (عرضه في قسم المسلسلات المميزة)</span>
                          <span className="text-[10px] text-gray-400 font-normal mt-0.5">عند تحديد هذا الخيار، سيظهر العمل في الشريط الدوار للمسلسلات المميزة بأعلى واجهة المنصة.</span>
                        </label>
                      </div>

                    {/* ========================================== */}
                    {/* SEASONS & EPISODES MANAGER FOR TV SERIES */}
                    {/* ========================================== */}
                    {(activeSection === 'shows' || activeSection === 'turkish-shows' || activeSection === 'featured-shows' || editingShow?.type === 'مسلسل') && (
                      <div className="col-span-full bg-gray-950/40 border border-gray-800/80 p-4 rounded-xl mt-3 space-y-4">
                          <div className="flex justify-between items-center pb-2.5 border-b border-gray-800">
                            <div>
                              <h4 className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                                <Layers className="w-4 h-4" />
                                <span>هيكلة مواسم وحلقات المسلسل</span>
                              </h4>
                              <p className="text-[10px] text-gray-400 mt-1">
                                أضف المواسم، ثم أضف الحلقات لكل موسم مع رابط الفيديو الخاص بها بشكل احترافي.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const currentSeasons = editingShow?.seasons || [];
                                const nextSeasonNum = currentSeasons.length + 1;
                                const newSeason: Season = {
                                  id: `season_${Date.now()}_${nextSeasonNum}`,
                                  number: nextSeasonNum,
                                  title: `الموسم ${nextSeasonNum}`,
                                  episodes: []
                                };
                                setEditingShow({
                                  ...editingShow,
                                  seasons: [...currentSeasons, newSeason]
                                });
                              }}
                              className="bg-amber-500 hover:bg-amber-600 text-black text-[11px] px-3 py-1.5 rounded font-bold transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>إضافة موسم جديد</span>
                            </button>
                          </div>

                          <div className="space-y-4">
                            {(editingShow?.seasons || []).length === 0 ? (
                              <div className="text-center py-6 text-gray-500 text-xs">
                                لا توجد مواسم مضافة بعد لهذا المسلسل. اضغط على زر "إضافة موسم جديد" للبدء في الهيكلة.
                              </div>
                            ) : (
                              (editingShow?.seasons || []).map((season, sIdx) => (
                                <div key={season.id} className="bg-gray-900/60 border border-gray-800/70 rounded-lg p-3 space-y-3">
                                  <div className="flex justify-between items-center pb-2 border-b border-gray-800/50 flex-wrap gap-2">
                                    <div className="flex items-center gap-2 flex-grow max-w-md">
                                      <span className="text-[10px] font-black text-white bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded border border-amber-500/20">
                                        موسم {season.number}
                                      </span>
                                      <input
                                        type="text"
                                        value={season.title || ''}
                                        onChange={(e) => {
                                          const updatedSeasons = [...(editingShow?.seasons || [])];
                                          updatedSeasons[sIdx].title = e.target.value;
                                          setEditingShow({ ...editingShow, seasons: updatedSeasons });
                                        }}
                                        className="bg-gray-950 border border-gray-800 focus:border-primary text-[11px] rounded px-2.5 py-1 text-white outline-none flex-grow"
                                        placeholder="عنوان الموسم (مثال: الموسم الأول)"
                                      />
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const updatedSeasons = [...(editingShow?.seasons || [])];
                                          const nextEpNum = updatedSeasons[sIdx].episodes.length + 1;
                                          const newEp: Episode = {
                                            id: `ep_${Date.now()}_${nextEpNum}`,
                                            number: nextEpNum,
                                            title: `الحلقة ${nextEpNum}`,
                                            description: `أحداث مشوقة ومفاجآت غير متوقعة تدور في الحلقة ${nextEpNum} من المسلسل.`,
                                            videoUrl: ''
                                          };
                                          updatedSeasons[sIdx].episodes = [...updatedSeasons[sIdx].episodes, newEp];
                                          setEditingShow({ ...editingShow, seasons: updatedSeasons });
                                        }}
                                        className="bg-sky-600/20 hover:bg-sky-600/30 text-sky-400 border border-sky-500/20 text-[10px] px-2.5 py-1 rounded font-bold transition-all cursor-pointer flex items-center gap-1"
                                      >
                                        <PlusCircle className="w-3.5 h-3.5" />
                                        <span>إضافة حلقة</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (window.confirm(`هل أنت متأكد من حذف الموسم ${season.number} بكافة حلقاته؟`)) {
                                            const updatedSeasons = (editingShow?.seasons || []).filter((_, idx) => idx !== sIdx);
                                            // Recalculate season numbers
                                            const renumbered = updatedSeasons.map((s, idx) => ({
                                              ...s,
                                              number: idx + 1,
                                              title: s.title.startsWith('الموسم ') ? `الموسم ${idx + 1}` : s.title
                                            }));
                                            setEditingShow({ ...editingShow, seasons: renumbered });
                                          }
                                        }}
                                        className="text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 p-1.5 rounded transition-all cursor-pointer"
                                        title="حذف الموسم"
                                      >
                                        <Trash className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* List of episodes in Season */}
                                  <div className="space-y-2">
                                    {season.episodes.length === 0 ? (
                                      <div className="text-center py-4 text-gray-600 text-[11px]">
                                        لا توجد حلقات مضافة في هذا الموسم بعد. اضغط على "إضافة حلقة".
                                      </div>
                                    ) : (
                                      season.episodes.map((episode, eIdx) => (
                                        <div key={episode.id} className="bg-gray-950/80 border border-gray-800/40 rounded-md p-3 space-y-2 relative">
                                          <div className="flex items-center justify-between gap-3 flex-wrap">
                                            <div className="flex items-center gap-2">
                                              <span className="text-[10px] font-black text-white bg-gray-800 px-2 py-0.5 rounded">
                                                حلقة {episode.number}
                                              </span>
                                              <input
                                                type="text"
                                                value={episode.title || ''}
                                                onChange={(e) => {
                                                  const updatedSeasons = [...(editingShow?.seasons || [])];
                                                  updatedSeasons[sIdx].episodes[eIdx].title = e.target.value;
                                                  setEditingShow({ ...editingShow, seasons: updatedSeasons });
                                                }}
                                                className="bg-gray-900 border border-gray-800 focus:border-primary text-[11px] rounded px-2 py-1 text-white outline-none w-32 md:w-44"
                                                placeholder="اسم الحلقة (اختياري)"
                                              />
                                            </div>

                                            {/* Video URL for Episode */}
                                            <div className="flex-grow flex items-center gap-1.5 min-w-[200px]">
                                              <span className="text-[10px] text-gray-400 font-bold">رابط فيديو الحلقة: <span className="text-rose-500">*</span></span>
                                              <input
                                                type="text"
                                                required
                                                value={episode.videoUrl}
                                                onChange={(e) => {
                                                  const updatedSeasons = [...(editingShow?.seasons || [])];
                                                  updatedSeasons[sIdx].episodes[eIdx].videoUrl = e.target.value;
                                                  setEditingShow({ ...editingShow, seasons: updatedSeasons });
                                                }}
                                                className="bg-gray-900 border border-gray-800 focus:border-primary text-[11px] rounded px-2 py-1 text-white outline-none font-mono flex-grow"
                                                placeholder="مثال: https://www.youtube.com/watch?v=... أو رابط فيديو مباشر MP4"
                                              />
                                            </div>

                                            <button
                                              type="button"
                                              onClick={() => {
                                                const updatedSeasons = [...(editingShow?.seasons || [])];
                                                updatedSeasons[sIdx].episodes = updatedSeasons[sIdx].episodes.filter((_, idx) => idx !== eIdx);
                                                // Recalculate episode numbers inside this season
                                                updatedSeasons[sIdx].episodes = updatedSeasons[sIdx].episodes.map((ep, idx) => ({
                                                  ...ep,
                                                  number: idx + 1,
                                                  title: ep.title.startsWith('الحلقة ') ? `الحلقة ${idx + 1}` : ep.title
                                                }));
                                                setEditingShow({ ...editingShow, seasons: updatedSeasons });
                                              }}
                                              className="text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 p-1 rounded transition-all cursor-pointer"
                                              title="حذف الحلقة"
                                            >
                                              <X className="w-3.5 h-3.5" />
                                            </button>
                                          </div>

                                          {/* Optional Episode Description */}
                                          <div className="flex gap-2">
                                            <span className="text-[10px] text-gray-500 font-bold mt-1 shrink-0">وصف الحلقة:</span>
                                            <input
                                              type="text"
                                              value={episode.description || ''}
                                              onChange={(e) => {
                                                const updatedSeasons = [...(editingShow?.seasons || [])];
                                                updatedSeasons[sIdx].episodes[eIdx].description = e.target.value;
                                                setEditingShow({ ...editingShow, seasons: updatedSeasons });
                                              }}
                                              className="bg-gray-900 border border-gray-800 focus:border-primary text-[11px] rounded px-2 py-1 text-white outline-none flex-grow"
                                              placeholder="نبذة مختصرة عن أحداث هذه الحلقة..."
                                            />
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-3 pt-4 border-t border-gray-800">
                      <button
                        type="submit"
                        className="bg-primary hover:bg-opacity-90 text-white text-xs px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 cursor-pointer shadow-md shadow-primary/20"
                      >
                        <Save className="w-4 h-4" />
                        <span>حفظ العمل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingShow(null);
                          setIsAddingNew(false);
                        }}
                        className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs px-4 py-2.5 rounded-lg font-bold cursor-pointer"
                      >
                        <span>إلغاء</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Shows List View */
                  <div className="space-y-4">
                    <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-800 text-xs text-gray-400 leading-relaxed flex items-center gap-2">
                      <Info className="w-5 h-5 text-amber-500 flex-shrink-0" />
                      <span>اضغط على أيقونة النجمة بجانب أي عمل فني لإضافته أو إزالته فوراً من <b>سلايدر الرئيسية البارز</b>.</span>
                    </div>

                    <div className="border border-gray-800 rounded-lg overflow-hidden">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-[#1E293B] text-gray-300 uppercase font-bold border-b border-gray-800">
                          <tr>
                            <th className="p-3">صورة العرض</th>
                            <th className="p-3">العنوان</th>
                            <th className="p-3">التصنيف</th>
                            <th className="p-3">التقييم</th>
                            {(activeSection === 'shows' || activeSection === 'turkish-shows' || activeSection === 'featured-shows') && <th className="p-3">المواسم / الحلقات</th>}
                            <th className="p-3 text-center">السلايدر</th>
                            <th className="p-3 text-center">الإجراءات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/60">
                          {shows
                            .filter((show) => {
                              if (activeSection === 'shows') return show.type === 'مسلسل';
                              if (activeSection === 'turkish-shows') {
                                return show.type === 'مسلسل' && (show.category.includes('تركي') || show.tag?.includes('تركي') || show.id.startsWith('turkish') || show.category.includes('تركيا'));
                              }
                              if (activeSection === 'featured-shows') {
                                return show.isFeatured === true || (show.isFeatured !== false && (show.tag === 'مميز' || show.category.includes('مميز') || show.id.startsWith('featured')));
                              }
                              return show.type === 'فيلم';
                            })
                            .map((show) => {
                              const isSlide = slides.some(s => s.id === show.id);
                              const totalSeasons = show.seasons?.length || 0;
                              const totalEpisodes = show.seasons?.reduce((acc, s) => acc + s.episodes.length, 0) || show.episodesCount || 0;
                              return (
                                <tr key={show.id} className="hover:bg-gray-800/30 transition-all">
                                  <td className="p-3">
                                    <img 
                                      src={show.image} 
                                      alt="" 
                                      className="w-10 h-14 object-cover rounded-md border border-gray-800 shadow-md"
                                      referrerPolicy="no-referrer"
                                    />
                                  </td>
                                  <td className="p-3 font-bold text-white max-w-[150px] truncate">{show.title}</td>
                                  <td className="p-3 text-gray-300">{show.category}</td>
                                  <td className="p-3 text-amber-400 font-black">★ {show.rating || 9.0}</td>
                                  {(activeSection === 'shows' || activeSection === 'turkish-shows' || activeSection === 'featured-shows') && (
                                    <td className="p-3 text-gray-400">
                                      {totalSeasons > 0 
                                        ? `${totalSeasons} مواسم (${totalEpisodes} حلقة)` 
                                        : `${totalEpisodes} حلقة (افتراضي)`}
                                    </td>
                                  )}
                                  <td className="p-3 text-center">
                                    <button
                                      onClick={() => handleToggleSlide(show)}
                                      className={`p-1.5 rounded-full transition-all cursor-pointer ${
                                        isSlide ? 'text-amber-500 bg-amber-500/10 hover:bg-amber-500/20' : 'text-gray-500 hover:text-white bg-gray-800/40'
                                      }`}
                                      title={isSlide ? 'إزالة من السلايدر' : 'إضافة إلى السلايدر البارز'}
                                    >
                                      <Star className={`w-4 h-4 ${isSlide ? 'fill-current' : ''}`} />
                                    </button>
                                  </td>
                                  <td className="p-3">
                                    <div className="flex items-center justify-center gap-1.5">
                                      <button
                                        onClick={() => setEditingShow(show)}
                                        className="p-1.5 text-sky-400 hover:text-sky-300 hover:bg-sky-950/30 rounded transition-all cursor-pointer"
                                        title="تعديل العمل"
                                      >
                                        <Edit className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteShow(show.id)}
                                        className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 rounded transition-all cursor-pointer"
                                        title="حذف العمل"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* SUBSECTION: SLIDES */}
            {/* ========================================================================= */}
            {activeSection === 'slides' && (
              <div className="space-y-4">
                {(editingSlide || isAddingNew) ? (
                  <form onSubmit={handleSaveSlide} className="space-y-4">
                    <h3 className="text-sm font-bold text-primary pb-2 border-b border-gray-800 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-primary" />
                      <span>{editingSlide?.id ? `تعديل السلايدر: ${editingSlide.title}` : 'إضافة سلايدر جديد'}</span>
                    </h3>

                    {/* Choose between Link to existing content or Custom ad */}
                    <div className="bg-gray-900/40 p-4 rounded-xl border border-gray-800/80 space-y-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-bold text-gray-400">طريقة إنشاء السلايدر:</label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setSlideSourceType('link');
                              if (editingSlide) {
                                setEditingSlide({
                                  ...editingSlide,
                                  type: 'مسلسل'
                                });
                              }
                            }}
                            className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                              slideSourceType === 'link'
                                ? 'bg-primary/20 border-primary text-primary shadow-sm shadow-primary/10'
                                : 'bg-gray-800/40 border-gray-700/60 text-gray-400 hover:text-white'
                            }`}
                          >
                            ربط بمحتوى فني موجود في المنصة
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSlideSourceType('custom');
                              if (editingSlide) {
                                setEditingSlide({
                                  ...editingSlide,
                                  type: 'إعلان',
                                  targetType: undefined,
                                  targetId: undefined,
                                  buttonUrl: undefined
                                });
                              }
                            }}
                            className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                              slideSourceType === 'custom'
                                ? 'bg-primary/20 border-primary text-primary shadow-sm shadow-primary/10'
                                : 'bg-gray-800/40 border-gray-700/60 text-gray-400 hover:text-white'
                            }`}
                          >
                            إعلان مخصص / ترويجي بالكامل
                          </button>
                        </div>
                      </div>

                      {/* MODE 1: LINK TO EXISTING CONTENT */}
                      {slideSourceType === 'link' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-800/60">
                          {/* Content Type Selector */}
                          <div className="flex flex-col gap-1">
                            <label className="text-[11px] font-bold text-gray-400">نوع المحتوى المراد ربطه:</label>
                            <select
                              value={linkContentType}
                              onChange={(e) => {
                                const type = e.target.value as any;
                                setLinkContentType(type);
                                // Reset target fields when content type changes
                                if (editingSlide) {
                                  setEditingSlide({
                                    ...editingSlide,
                                    targetType: type,
                                    targetId: '',
                                    title: '',
                                    description: '',
                                    image: '',
                                    category: ''
                                  });
                                }
                              }}
                              className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                            >
                              <option value="مسلسل">مسلسلات (Series)</option>
                              <option value="فيلم">أفلام (Movies)</option>
                              <option value="بث مباشر">بث مباشر وقنوات تلفاز (Live Channels)</option>
                              <option value="راديو">إذاعات راديو حية (Radio Stations)</option>
                            </select>
                          </div>

                          {/* Specific Item Selector */}
                          <div className="flex flex-col gap-1">
                            <label className="text-[11px] font-bold text-gray-400">اختر العمل / القناة:</label>
                            <select
                              value={editingSlide?.targetId || ''}
                              onChange={(e) => {
                                const id = e.target.value;
                                if (!id) return;
                                
                                // Find the item details to pre-fill
                                let itemTitle = '';
                                let itemDesc = '';
                                let itemImg = '';
                                let itemCat = '';
                                
                                if (linkContentType === 'مسلسل' || linkContentType === 'فيلم') {
                                  const found = shows.find(s => s.id === id);
                                  if (found) {
                                    itemTitle = found.title;
                                    itemDesc = found.description;
                                    itemImg = found.image;
                                    itemCat = found.category;
                                  }
                                } else if (linkContentType === 'بث مباشر') {
                                  const found = channels.find(c => c.id === id);
                                  if (found) {
                                    itemTitle = found.title;
                                    itemDesc = found.description;
                                    itemImg = found.image;
                                    itemCat = 'بث حي';
                                  }
                                } else if (linkContentType === 'راديو') {
                                  const found = stations.find(s => s.id === id);
                                  if (found) {
                                    itemTitle = found.title;
                                    itemDesc = found.description || '';
                                    itemImg = found.image;
                                    itemCat = found.frequency;
                                  }
                                }

                                if (editingSlide) {
                                  setEditingSlide({
                                    ...editingSlide,
                                    targetId: id,
                                    targetType: linkContentType,
                                    title: itemTitle,
                                    description: itemDesc,
                                    image: itemImg,
                                    category: itemCat,
                                    type: linkContentType
                                  });
                                }
                              }}
                              className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                            >
                              <option value="">-- اختر من القائمة --</option>
                              {linkContentType === 'مسلسل' && shows.filter(s => s.type === 'مسلسل').map(s => (
                                <option key={s.id} value={s.id}>{s.title}</option>
                              ))}
                              {linkContentType === 'فيلم' && shows.filter(s => s.type === 'فيلم').map(s => (
                                <option key={s.id} value={s.id}>{s.title}</option>
                              ))}
                              {linkContentType === 'بث مباشر' && channels.map(c => (
                                <option key={c.id} value={c.id}>{c.title}</option>
                              ))}
                              {linkContentType === 'راديو' && stations.map(s => (
                                <option key={s.id} value={s.id}>{s.title} ({s.frequency})</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}

                      {/* MODE 2: CUSTOM AD/PROMO */}
                      {slideSourceType === 'custom' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-800/60">
                          {/* Action Target Selector */}
                          <div className="flex flex-col gap-1">
                            <label className="text-[11px] font-bold text-gray-400">إجراء عند الضغط على الزر الأساسي:</label>
                            <select
                              value={editingSlide?.targetType || 'لا يوجد'}
                              onChange={(e) => {
                                const val = e.target.value as any;
                                if (editingSlide) {
                                  setEditingSlide({
                                    ...editingSlide,
                                    targetType: val === 'لا يوجد' ? undefined : val,
                                    targetId: '',
                                    buttonUrl: ''
                                  });
                                }
                              }}
                              className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                            >
                              <option value="لا يوجد">لا يوجد (إعلان تعريفي فقط بدون انتقال)</option>
                              <option value="مسلسل">الانتقال إلى مسلسل بالمنصة</option>
                              <option value="فيلم">الانتقال إلى فيلم بالمنصة</option>
                              <option value="بث مباشر">الانتقال إلى قناة بث مباشر</option>
                              <option value="راديو">الانتقال إلى إذاعة راديو حية</option>
                              <option value="رابط خارجي">الانتقال لرابط خارجي (موقع مخصص)</option>
                            </select>
                          </div>

                          {/* Specific link parameters depending on target type */}
                          {editingSlide?.targetType && editingSlide.targetType !== 'رابط خارجي' && (
                            <div className="flex flex-col gap-1">
                              <label className="text-[11px] font-bold text-gray-400">اختر محتوى الهدف للزر:</label>
                              <select
                                value={editingSlide?.targetId || ''}
                                onChange={(e) => {
                                  if (editingSlide) {
                                    setEditingSlide({
                                      ...editingSlide,
                                      targetId: e.target.value
                                    });
                                  }
                                }}
                                className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                              >
                                <option value="">-- اختر من القائمة --</option>
                                {editingSlide.targetType === 'مسلسل' && shows.filter(s => s.type === 'مسلسل').map(s => (
                                  <option key={s.id} value={s.id}>{s.title}</option>
                                ))}
                                {editingSlide.targetType === 'فيلم' && shows.filter(s => s.type === 'فيلم').map(s => (
                                  <option key={s.id} value={s.id}>{s.title}</option>
                                ))}
                                {editingSlide.targetType === 'بث مباشر' && channels.map(c => (
                                  <option key={c.id} value={c.id}>{c.title}</option>
                                ))}
                                {editingSlide.targetType === 'راديو' && stations.map(s => (
                                  <option key={s.id} value={s.id}>{s.title} ({s.frequency})</option>
                                ))}
                              </select>
                            </div>
                          )}

                          {editingSlide?.targetType === 'رابط خارجي' && (
                            <div className="flex flex-col gap-1">
                              <label className="text-[11px] font-bold text-gray-400">رابط الموقع الخارجي (URL):</label>
                              <input
                                type="url"
                                value={editingSlide?.buttonUrl || ''}
                                onChange={(e) => {
                                  if (editingSlide) {
                                    setEditingSlide({
                                      ...editingSlide,
                                      buttonUrl: e.target.value
                                    });
                                  }
                                }}
                                placeholder="مثال: https://google.com"
                                className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Shared Fields Form */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-900/20 p-4 rounded-xl border border-gray-800/60">
                      {/* Slide Title */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">عنوان السلايدر الرئيسي <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingSlide?.title || ''}
                          onChange={(e) => {
                            if (editingSlide) {
                              setEditingSlide({ ...editingSlide, title: e.target.value });
                            }
                          }}
                          placeholder="مثال: شاهد مسلسل شباب البومب الحصري"
                          className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                      </div>

                      {/* Image URL */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">رابط صورة الخلفية الفخمة للسلايدر <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingSlide?.image || ''}
                          onChange={(e) => {
                            if (editingSlide) {
                              setEditingSlide({ ...editingSlide, image: e.target.value });
                            }
                          }}
                          placeholder="أدخل رابط صورة بدقة عالية"
                          className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                      </div>

                      {/* Description */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">الوصف أو التفاصيل المعروضة على السلايدر:</label>
                        <textarea
                          rows={3}
                          value={editingSlide?.description || ''}
                          onChange={(e) => {
                            if (editingSlide) {
                              setEditingSlide({ ...editingSlide, description: e.target.value });
                            }
                          }}
                          placeholder="أدخل نبذة تشويقية جذابة للزوار لحثهم على الضغط والانتقال للعمل..."
                          className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                      </div>

                      {/* Category Tag */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">التصنيف أو التصنيف الفرعي (الوسم):</label>
                        <input
                          type="text"
                          value={editingSlide?.category || ''}
                          onChange={(e) => {
                            if (editingSlide) {
                              setEditingSlide({ ...editingSlide, category: e.target.value });
                            }
                          }}
                          placeholder="مثال: دراما / تشويق أو إعلان مميز"
                          className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                      </div>

                      {/* Button Text */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">نص زر الإجراء الأساسي:</label>
                        <input
                          type="text"
                          value={editingSlide?.buttonText || ''}
                          onChange={(e) => {
                            if (editingSlide) {
                              setEditingSlide({ ...editingSlide, buttonText: e.target.value });
                            }
                          }}
                          placeholder="مثال: شاهــــد الآن أو استمع للإذاعة"
                          className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                      </div>

                      {/* Rating (optional) */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">التقييم (اختياري):</label>
                        <input
                          type="number"
                          step="0.1"
                          max="10"
                          min="0"
                          value={editingSlide?.rating || ''}
                          onChange={(e) => {
                            if (editingSlide) {
                              setEditingSlide({ ...editingSlide, rating: parseFloat(e.target.value) || undefined });
                            }
                          }}
                          placeholder="9.7"
                          className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                      </div>

                      {/* Year (optional) */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">السنة (اختياري):</label>
                        <input
                          type="number"
                          value={editingSlide?.year || ''}
                          onChange={(e) => {
                            if (editingSlide) {
                              setEditingSlide({ ...editingSlide, year: parseInt(e.target.value) || undefined });
                            }
                          }}
                          placeholder="2026"
                          className="bg-gray-950 border border-gray-800/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary/50"
                        />
                      </div>
                    </div>

                    {/* Actions block */}
                    <div className="flex justify-end gap-3 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlide(null);
                          setIsAddingNew(false);
                        }}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs rounded-lg font-bold transition-all cursor-pointer"
                      >
                        إلغاء التغييرات
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-primary hover:bg-opacity-90 text-white text-xs rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-primary/20"
                      >
                        <Save className="w-4 h-4" />
                        <span>حفظ شريحة السلايدر</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  // slides list view
                  <div className="space-y-4">
                    <div className="bg-[#1E293B]/60 p-4 rounded-xl border border-gray-800 text-xs text-gray-300 leading-relaxed space-y-1">
                      <p className="font-bold text-amber-400 flex items-center gap-1">
                        <Info className="w-4 h-4 text-amber-400" />
                        <span>إرشادات تزيين السلايدر:</span>
                      </p>
                      <p>• السلايدر هو الواجهة الرئيسية الفخمة التي يراها الزائر فوراً عند فتح منصة "استراحة الأمير نت".</p>
                      <p>• يمكنك إضافة أي نوع عمل (أفلام، مسلسلات، راديو، أو بث مباشر) للسلايدر، أو حتى تصميم إعلانات ترويجية مخصصة للزوار.</p>
                      <p>• يمكنك سحب وإعادة ترتيب السلايدات لتحديد الأولوية التنازلية بكل سهولة باستخدام أسهم الترتيب.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {slides.map((slide, index) => (
                        <div 
                          key={slide.id} 
                          className="bg-gray-900/60 p-4 rounded-xl border border-gray-800 flex items-center gap-4 hover:border-gray-700/60 transition-all group"
                        >
                          <img 
                            src={slide.image} 
                            alt="" 
                            className="w-16 h-22 object-cover rounded-lg border border-gray-800/80 shadow-md flex-shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-grow min-w-0">
                            <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full font-bold inline-block mb-1">
                              الترتيب: {index + 1}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[9px] bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded font-black">
                                {slide.type}
                              </span>
                              {slide.targetType && (
                                <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-bold">
                                  ← {slide.targetType}
                                </span>
                              )}
                            </div>
                            <h4 className="text-sm font-bold text-white truncate mt-1">{slide.title}</h4>
                            <p className="text-[10px] text-gray-400 truncate mt-0.5">{slide.category || 'عام'}</p>
                            <p className="text-[10px] text-amber-400 font-bold mt-1">
                              {slide.buttonText ? `الزر: ${slide.buttonText}` : 'الزر: تفاصيل'}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            {/* Order adjustment actions */}
                            <button
                              onClick={() => {
                                if (index > 0) {
                                  const updated = [...slides];
                                  const temp = updated[index];
                                  updated[index] = updated[index - 1];
                                  updated[index - 1] = temp;
                                  LocalDB.saveSlides(updated);
                                  reloadAll();
                                }
                              }}
                              disabled={index === 0}
                              className="p-1.5 bg-gray-800 text-gray-400 hover:text-white rounded disabled:opacity-35 disabled:hover:text-gray-400 cursor-pointer"
                            >
                              <MoveUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (index < slides.length - 1) {
                                  const updated = [...slides];
                                  const temp = updated[index];
                                  updated[index] = updated[index + 1];
                                  updated[index + 1] = temp;
                                  LocalDB.saveSlides(updated);
                                  reloadAll();
                                }
                              }}
                              disabled={index === slides.length - 1}
                              className="p-1.5 bg-gray-800 text-gray-400 hover:text-white rounded disabled:opacity-35 disabled:hover:text-gray-400 cursor-pointer"
                            >
                              <MoveDown className="w-3.5 h-3.5" />
                            </button>
                            <div className="flex gap-1.5 mt-1">
                              <button
                                onClick={() => {
                                  setEditingSlide(slide);
                                  setSlideSourceType(slide.type === 'إعلان' ? 'custom' : 'link');
                                  setLinkContentType(slide.targetType || 'مسلسل');
                                }}
                                className="p-1.5 text-sky-400 hover:text-sky-300 hover:bg-sky-950/40 rounded transition-all cursor-pointer"
                                title="تعديل شريحة السلايدر"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSlide(slide.id)}
                                className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded transition-all cursor-pointer"
                                title="إزالة من السلايدر"
                              >
                                <Trash className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {slides.length === 0 && (
                        <div className="col-span-full py-16 text-center text-gray-500 text-xs">
                          لا يوجد أي سلايدات معروضة حالياً، يُرجى الضغط على "إضافة جديد" لتخصيص محتوى السلايدر.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* SUBSECTION: LIVE CHANNELS */}
            {/* ========================================================================= */}
            {activeSection === 'channels' && (
              <div>
                {(editingChannel || isAddingNew) ? (
                  <form onSubmit={handleSaveChannel} className="space-y-4">
                    <h3 className="text-sm font-bold text-primary pb-2 border-b border-gray-800">
                      {isAddingNew ? 'إضافة قناة بث مباشر جديدة' : `تعديل القناة: ${editingChannel?.title}`}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">اسم القناة التلفزيونية <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingChannel?.title || ''}
                          onChange={(e) => setEditingChannel({ ...editingChannel, title: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: قناة MBC1 الحية"
                        />
                      </div>

                      {/* Stream URL */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">رابط البث أو الإرسال المباشر (رابط فيديو أو Youtube)</label>
                        <input
                          type="text"
                          value={editingChannel?.streamUrl || ''}
                          onChange={(e) => setEditingChannel({ ...editingChannel, streamUrl: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                          placeholder="مثال: https://www.youtube.com/embed/uSgY941o_L0"
                        />
                      </div>

                      {/* Viewers Count */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">عدد المشاهدين الحاليين (للعرض والتميز)</label>
                        <input
                          type="text"
                          value={editingChannel?.viewersCount || ''}
                          onChange={(e) => setEditingChannel({ ...editingChannel, viewersCount: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: 14.5K"
                        />
                      </div>

                      {/* Active Status */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">حالة البث الحالية</label>
                        <select
                          value={editingChannel?.isLive ? 'true' : 'false'}
                          onChange={(e) => setEditingChannel({ ...editingChannel, isLive: e.target.value === 'true' })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                        >
                          <option value="true">بث مباشر الآن (LIVE)</option>
                          <option value="false">متوقف مؤقتاً</option>
                        </select>
                      </div>

                      {/* Image Thumbnail URL */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">رابط صورة أو شعار القناة التلفزيونية <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingChannel?.image || ''}
                          onChange={(e) => setEditingChannel({ ...editingChannel, image: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                          placeholder="أدخل رابط شعار القناة المباشر"
                        />
                      </div>

                      {/* Description */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">الوصف والدليل المختصر</label>
                        <textarea
                          rows={3}
                          value={editingChannel?.description || ''}
                          onChange={(e) => setEditingChannel({ ...editingChannel, description: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none resize-none leading-relaxed"
                          placeholder="وصف القناة ومحتوى العرض اليومي والمسلسلات الحصرية عليها..."
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-800">
                      <button
                        type="submit"
                        className="bg-primary hover:bg-opacity-90 text-white text-xs px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 cursor-pointer shadow-md shadow-primary/20"
                      >
                        <Save className="w-4 h-4" />
                        <span>حفظ القناة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingChannel(null);
                          setIsAddingNew(false);
                        }}
                        className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs px-4 py-2.5 rounded-lg font-bold cursor-pointer"
                      >
                        <span>إلغاء</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Channels list */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {channels.map((ch) => (
                      <div key={ch.id} className="bg-gray-900/60 p-4 rounded-xl border border-gray-800 flex items-center gap-4">
                        <img 
                          src={ch.image} 
                          alt="" 
                          className="w-14 h-14 object-cover rounded-lg border border-gray-800 flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-grow min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-bold text-white truncate">{ch.title}</h4>
                            {ch.isLive && (
                              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400 truncate mt-1">{ch.description}</p>
                          <p className="text-[9px] text-primary font-bold mt-1">مشاهدون: {ch.viewersCount}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingChannel(ch)}
                            className="p-2 text-sky-400 hover:bg-sky-950/30 rounded transition-all cursor-pointer"
                            title="تعديل القناة"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteChannel(ch.id)}
                            className="p-2 text-rose-400 hover:bg-rose-950/30 rounded transition-all cursor-pointer"
                            title="حذف القناة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* SUBSECTION: RADIO STATIONS */}
            {/* ========================================================================= */}
            {activeSection === 'radio' && (
              <div>
                {(editingStation || isAddingNew) ? (
                  <form onSubmit={handleSaveStation} className="space-y-4">
                    <h3 className="text-sm font-bold text-primary pb-2 border-b border-gray-800">
                      {isAddingNew ? 'إضافة محطة راديو جديدة' : `تعديل المحطة الإذاعية: ${editingStation?.title}`}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Title */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">اسم الإذاعة <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingStation?.title || ''}
                          onChange={(e) => setEditingStation({ ...editingStation, title: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: إذاعة يو إف إم الرياضية"
                        />
                      </div>

                      {/* Frequency */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">التردد بالـ FM <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingStation?.frequency || ''}
                          onChange={(e) => setEditingStation({ ...editingStation, frequency: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: 90.0 FM"
                        />
                      </div>

                      {/* Audio stream URL */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">رابط البث المباشر الصوتي المباشر للمحطة</label>
                        <input
                          type="text"
                          value={editingStation?.streamUrl || ''}
                          onChange={(e) => setEditingStation({ ...editingStation, streamUrl: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                          placeholder="مثال: https://stream.radiojar.com/6qy3hdz7qm8uv"
                        />
                      </div>

                      {/* Image Thumbnail Link */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">رابط صورة أو بوستر المحطة الإذاعية</label>
                        <input
                          type="text"
                          value={editingStation?.image || ''}
                          onChange={(e) => setEditingStation({ ...editingStation, image: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                          placeholder="أدخل رابط صورة الإذاعة المباشر"
                        />
                      </div>

                      {/* Description */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">وصف وتعريف بالإذاعة</label>
                        <textarea
                          rows={2}
                          value={editingStation?.description || ''}
                          onChange={(e) => setEditingStation({ ...editingStation, description: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none resize-none leading-relaxed"
                          placeholder="مثال: منبر الرياضة السعودية والخليجية الأبرز، برامج حوارية تفاعلية..."
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-800">
                      <button
                        type="submit"
                        className="bg-primary hover:bg-opacity-90 text-white text-xs px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 cursor-pointer shadow-md shadow-primary/20"
                      >
                        <Save className="w-4 h-4" />
                        <span>حفظ المحطة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStation(null);
                          setIsAddingNew(false);
                        }}
                        className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs px-4 py-2.5 rounded-lg font-bold cursor-pointer"
                      >
                        <span>إلغاء</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Radio Stations list */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {stations.map((st) => (
                      <div key={st.id} className="bg-gray-900/60 p-4 rounded-xl border border-gray-800 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-gray-800 flex items-center justify-center text-primary font-bold shadow-inner overflow-hidden flex-shrink-0">
                          {st.image ? (
                            <img src={st.image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Radio className="w-6 h-6" />
                          )}
                        </div>
                        <div className="flex-grow min-w-0">
                          <h4 className="text-xs font-bold text-white truncate">{st.title}</h4>
                          <span className="text-[10px] bg-emerald-950/40 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/10 inline-block mt-0.5 font-bold">
                            {st.frequency}
                          </span>
                          <p className="text-[10px] text-gray-400 truncate mt-1">{st.description}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingStation(st)}
                            className="p-2 text-sky-400 hover:bg-sky-950/30 rounded transition-all cursor-pointer"
                            title="تعديل المحطة"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteStation(st.id)}
                            className="p-2 text-rose-400 hover:bg-rose-950/30 rounded transition-all cursor-pointer"
                            title="حذف المحطة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* SUBSECTION: RAMADAN RECIPES */}
            {/* ========================================================================= */}
            {activeSection === 'recipes' && (
              <div>
                {(editingRecipe || isAddingNew) ? (
                  <form onSubmit={handleSaveRecipe} className="space-y-4">
                    <h3 className="text-sm font-bold text-primary pb-2 border-b border-gray-800">
                      {isAddingNew ? 'إضافة وصفة رمضانية جديدة' : `تعديل الوصفة: ${editingRecipe?.title}`}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Title */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">اسم الأكلة / الوصفة <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingRecipe?.title || ''}
                          onChange={(e) => setEditingRecipe({ ...editingRecipe, title: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: كبسة سعودية فاخرة بالدجاج والمكسرات"
                        />
                      </div>

                      {/* Time to prepare */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">وقت التحضير والتجهيز</label>
                        <input
                          type="text"
                          value={editingRecipe?.time || ''}
                          onChange={(e) => setEditingRecipe({ ...editingRecipe, time: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: 45 دقيقة"
                        />
                      </div>

                      {/* Thumbnail URL */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">رابط صورة الطبخة الجاهزة <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={editingRecipe?.image || ''}
                          onChange={(e) => setEditingRecipe({ ...editingRecipe, image: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                          placeholder="أدخل رابط صورة الطبخة المباشر"
                        />
                      </div>

                      {/* Brief description */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <label className="text-[11px] font-bold text-gray-400">نبذة تعريفية سريعة</label>
                        <textarea
                          rows={2}
                          value={editingRecipe?.description || ''}
                          onChange={(e) => setEditingRecipe({ ...editingRecipe, description: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none resize-none leading-relaxed"
                          placeholder="مثال: وصفات غنية ومتنوعة لأشهى الأطباق الرئيسية لتزيين مائدة الإفطار..."
                        />
                      </div>

                      {/* Ingredients Manager (Comma Separated list simplifies editing for client) */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[11px] font-bold text-gray-400">قائمة المكونات والمقادير (كل مكون في سطر منفصل)</label>
                          <span className="text-[9px] text-gray-500">سيتم حفظ كل سطر كمكون مستقل</span>
                        </div>
                        <textarea
                          rows={4}
                          value={(editingRecipe?.ingredients || []).join('\n')}
                          onChange={(e) => setEditingRecipe({ ...editingRecipe, ingredients: e.target.value.split('\n').filter(Boolean) })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-sans leading-relaxed"
                          placeholder="دجاجة كاملة مقطعة&#10;3 أكواب أرز بسمتي&#10;بهارات كبسة متنوعة..."
                        />
                      </div>

                      {/* Steps Manager */}
                      <div className="flex flex-col gap-1 md:col-span-2">
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[11px] font-bold text-gray-400">خطوات التحضير والإعداد (كل خطوة في سطر منفصل)</label>
                          <span className="text-[9px] text-gray-500">سيتم حفظ كل سطر كخطوة متسلسلة</span>
                        </div>
                        <textarea
                          rows={5}
                          value={(editingRecipe?.steps || []).join('\n')}
                          onChange={(e) => setEditingRecipe({ ...editingRecipe, steps: e.target.value.split('\n').filter(Boolean) })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-sans leading-relaxed"
                          placeholder="قم بغسل الأرز جيدا ونقعه بالماء الفاتر لمدة ٢٠ دقيقة.&#10;في قدر كبير سخن السمن وأضف البصل المفروم والبهارات..."
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-gray-800">
                      <button
                        type="submit"
                        className="bg-primary hover:bg-opacity-90 text-white text-xs px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 cursor-pointer shadow-md shadow-primary/20"
                      >
                        <Save className="w-4 h-4" />
                        <span>حفظ الوصفة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRecipe(null);
                          setIsAddingNew(false);
                        }}
                        className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs px-4 py-2.5 rounded-lg font-bold cursor-pointer"
                      >
                        <span>إلغاء</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Recipes list view */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recipes.map((rc) => (
                      <div key={rc.id} className="bg-gray-900/60 p-4 rounded-xl border border-gray-800 flex items-center gap-4">
                        <img 
                          src={rc.image} 
                          alt="" 
                          className="w-16 h-16 object-cover rounded-lg border border-gray-800 flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-grow min-w-0">
                          <h4 className="text-xs font-bold text-white truncate">{rc.title}</h4>
                          <span className="text-[10px] text-amber-400 font-bold block mt-1">🕒 يستغرق: {rc.time}</span>
                          <span className="text-[9px] text-gray-500 mt-0.5 block">{rc.ingredients.length} مقادير • {rc.steps.length} خطوات تحضير</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingRecipe(rc)}
                            className="p-2 text-sky-400 hover:bg-sky-950/30 rounded transition-all cursor-pointer"
                            title="تعديل الوصفة"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRecipe(rc.id)}
                            className="p-2 text-rose-400 hover:bg-rose-950/30 rounded transition-all cursor-pointer"
                            title="حذف الوصفة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================================= */}
            {/* SUBSECTION: USER / SUBSCRIBER MANAGEMENT */}
            {/* ========================================================================= */}
            {activeSection === 'users' && (
              <div className="text-right" dir="rtl">
                
                {/* Form to add user */}
                {isAddingNew && (
                  <form onSubmit={handleAddUser} className="space-y-4 bg-gray-900/40 p-5 rounded-xl border border-gray-800">
                    <h3 className="text-sm font-bold text-primary pb-2 border-b border-gray-800">إضافة مشترك أو عضو جديد</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">الاسم الكامل / اسم المستخدم <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={newUser.username}
                          onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="مثال: محمد الحربي"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">البريد الإلكتروني / اسم الحساب <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={newUser.email}
                          onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="example@domain.com أو معرف الدخول"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">كلمة المرور <span className="text-rose-500">*</span></label>
                        <input
                          type="password"
                          required
                          value={newUser.password}
                          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                          placeholder="لا تقل عن 6 أحرف"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">عنوان جهاز الاستقبال (MAC Address)</label>
                        <input
                          type="text"
                          value={newUser.macAddress}
                          onChange={(e) => setNewUser({ ...newUser, macAddress: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                          placeholder="00:11:22:33:44:55 (اختياري)"
                        />
                      </div>
                      <div className="flex items-center gap-2 mt-2 md:col-span-2">
                        <input
                          type="checkbox"
                          id="new-is-admin"
                          checked={newUser.isAdmin}
                          onChange={(e) => setNewUser({ ...newUser, isAdmin: e.target.checked })}
                          className="accent-primary w-4 h-4"
                        />
                        <label htmlFor="new-is-admin" className="text-xs font-bold text-gray-300 cursor-pointer">منح هذا المستخدم صلاحية مدير النظام الكاملة (أدمن)</label>
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end pt-2 border-t border-gray-800">
                      <button
                        type="button"
                        onClick={() => setIsAddingNew(false)}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-xs font-bold rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer"
                      >
                        إلغاء
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-primary hover:bg-opacity-90 text-xs font-bold rounded-lg text-white transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Save className="w-4 h-4" />
                        <span>حفظ وإضافة المشترك</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Form to edit user */}
                {editingUserKey && editingUser && (
                  <form onSubmit={handleUpdateUser} className="space-y-4 bg-gray-900/40 p-5 rounded-xl border border-gray-800">
                    <h3 className="text-sm font-bold text-primary pb-2 border-b border-gray-800">
                      تعديل بيانات المشترك: <span className="text-white font-black">{editingUserKey}</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">الاسم الكامل / اسم العضو</label>
                        <input
                          type="text"
                          required
                          value={editingUser.username || ''}
                          onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">كلمة المرور الجديدة</label>
                        <input
                          type="text"
                          required
                          value={editingUser.password || ''}
                          onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-400">عنوان جهاز الاستقبال (MAC Address)</label>
                        <input
                          type="text"
                          value={editingUser.macAddress || ''}
                          onChange={(e) => setEditingUser({ ...editingUser, macAddress: e.target.value })}
                          className="bg-gray-900 border border-gray-800 focus:border-primary text-xs rounded p-2.5 text-white outline-none font-mono"
                          placeholder="FF:FF:FF:FF:FF:FF"
                        />
                      </div>
                      <div className="flex items-center gap-2 mt-4 md:col-span-2">
                        <input
                          type="checkbox"
                          id="edit-is-admin"
                          checked={editingUser.isAdmin || false}
                          onChange={(e) => setEditingUser({ ...editingUser, isAdmin: e.target.checked })}
                          className="accent-primary w-4 h-4"
                        />
                        <label htmlFor="edit-is-admin" className="text-xs font-bold text-gray-300 cursor-pointer">منح هذا المشترك رتبة مدير النظام (أدمن)</label>
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end pt-2 border-t border-gray-800">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUserKey(null);
                          setEditingUser(null);
                        }}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-xs font-bold rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer"
                      >
                        إلغاء
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-primary hover:bg-opacity-90 text-xs font-bold rounded-lg text-white transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Save className="w-4 h-4" />
                        <span>تحديث البيانات</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* List of active users */}
                {!isAddingNew && !editingUserKey && (
                  <div className="space-y-4">
                    <div className="bg-slate-950/40 p-4 rounded-xl border border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-right">
                      <div>
                        <span className="text-xs font-bold text-white block">دليل المشتركين والحسابات النشطة</span>
                        <span className="text-[10px] text-gray-500">مجموع المشتركين المسجلين محلياً والنشطين على النظام.</span>
                      </div>
                      <div className="text-xs bg-[#FF5733]/10 border border-[#FF5733]/20 px-3 py-1.5 rounded-lg text-[#FF5733] font-black w-fit">
                        🔑 كلمة مرور الأدمن الافتراضية: admin
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.keys(usersList).map((key) => {
                        const u = usersList[key];
                        return (
                          <div 
                            key={key} 
                            className="bg-gray-900/30 border border-gray-800 hover:border-gray-700 rounded-xl p-4 transition-all flex flex-col justify-between"
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-black shrink-0">
                                  {u.username ? u.username.slice(0, 1) : u.email.slice(0, 1)}
                                </div>
                                <div className="min-w-0">
                                  <h4 className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                                    <span>{u.username || 'بدون اسم'}</span>
                                    {u.isAdmin && (
                                      <span className="bg-red-500/10 border border-red-500/30 text-red-400 text-[8px] font-black px-1.5 py-0.5 rounded-full">تاج الأدمن</span>
                                    )}
                                  </h4>
                                  <span className="text-[10px] text-gray-500 font-mono block truncate">{u.email}</span>
                                </div>
                              </div>

                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingUserKey(key);
                                    setEditingUser({ ...u });
                                  }}
                                  className="p-1.5 text-blue-400 hover:bg-blue-950/45 rounded transition-all cursor-pointer"
                                  title="تعديل الحساب"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(key)}
                                  disabled={u.email === 'abdulhamid@admin.com' || u.email === 'admin'}
                                  className="p-1.5 text-rose-500 hover:bg-rose-950/45 rounded transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                  title="حذف الحساب"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[10px] border-t border-gray-800/80 pt-2.5">
                              <div>
                                <span className="text-gray-500 font-semibold block">كلمة المرور</span>
                                <span className="text-gray-300 font-mono font-bold block bg-gray-950/30 rounded px-1.5 py-0.5 w-fit mt-0.5">{u.password}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 font-semibold block">عنوان الماك MAC</span>
                                <span className="text-gray-300 font-mono block truncate mt-0.5">{u.macAddress || 'لم يربط'}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
