import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Plus, Check, Search, Star, Film, Monitor, Tv, Radio, 
  Heart, Flame, Compass, Laugh, ShieldAlert, ArrowLeft, 
  ChevronLeft, ChevronRight, Clock, LogIn, X, Send, 
  Sparkles, ListCollapse, Volume2, Bookmark, CheckCircle, Info, MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Data & Types
import { Show, LiveChannel, RamadanRecipe, RadioStation, Comment } from './types';
import { LocalDB } from './lib/db';

// Custom Components
import Header from './components/Header';
import HeroSlider from './components/HeroSlider';
import CinemaModal from './components/CinemaModal';
import RecipeModal from './components/RecipeModal';
import LiveChannelPlayer from './components/LiveChannelPlayer';
import Footer from './components/Footer';
import BottomNav from './components/BottomNav';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Local Database States
  const [dbShows, setDbShows] = useState<Show[]>(() => LocalDB.getShows());
  const [dbSlides, setDbSlides] = useState<Show[]>(() => LocalDB.getSlides());
  const [dbChannels, setDbChannels] = useState<LiveChannel[]>(() => LocalDB.getChannels());
  const [dbStations, setDbStations] = useState<RadioStation[]>(() => LocalDB.getStations());
  const [dbRecipes, setDbRecipes] = useState<RamadanRecipe[]>(() => LocalDB.getRecipes());

  // Modals state
  const [selectedShow, setSelectedShow] = useState<Show | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<RamadanRecipe | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ email: string } | null>(null);
  const [prevTab, setPrevTab] = useState<string>('home');

  const handleShowClick = (show: Show) => {
    setPrevTab(activeTab === 'show-detail' || activeTab === 'recipe-detail' ? 'home' : activeTab);
    setSelectedShow(show);
    setActiveTab('show-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSlideClick = (slide: Show) => {
    const type = slide.targetType || slide.type;
    const targetId = slide.targetId || slide.id;

    if (type === 'مسلسل' || type === 'فيلم') {
      const show = dbShows.find(s => s.id === targetId) || (slide.type === 'مسلسل' || slide.type === 'فيلم' ? slide : null);
      if (show) {
        handleShowClick(show);
      }
    } else if (type === 'بث مباشر') {
      const channel = dbChannels.find(c => c.id === targetId);
      if (channel) {
        setSelectedChannel(channel);
        setActiveTab('live');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setActiveTab('live');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (type === 'راديو') {
      const station = dbStations.find(s => s.id === targetId);
      if (station) {
        setSelectedRadio(station);
        setIsRadioPlaying(true);
        setActiveTab('radio');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setActiveTab('radio');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (type === 'رابط خارجي' && slide.buttonUrl) {
      window.open(slide.buttonUrl, '_blank', 'noopener,noreferrer');
    } else {
      // Default fallback
      if (slide.type === 'مسلسل' || slide.type === 'فيلم') {
        handleShowClick(slide);
      }
    }
  };

  const handleRecipeClick = (recipe: RamadanRecipe) => {
    setPrevTab(activeTab === 'show-detail' || activeTab === 'recipe-detail' ? 'home' : activeTab);
    setSelectedRecipe(recipe);
    setActiveTab('recipe-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sign In inputs (Defaulted to admin for easy immediate testing)
  const [emailInput, setEmailInput] = useState('admin');
  const [passwordInput, setPasswordInput] = useState('admin');
  const [authSuccessMsg, setAuthSuccessMsg] = useState('');

  // Live Stream tab state
  const [selectedChannel, setSelectedChannel] = useState<LiveChannel>(() => {
    const channels = LocalDB.getChannels();
    return channels[0] || { id: 'fallback', title: 'قناة غير متوفرة', isLive: false, image: '', streamUrl: '' };
  });
  const [liveChatComments, setLiveChatComments] = useState<{ id: string; user: string; text: string; time: string }[]>([
    { id: 'l1', user: 'سلمان العتيبي', text: 'البث جودته رهيبة جداً! شكراً لكم', time: '11:42' },
    { id: 'l2', user: 'نورة الشمري', text: 'تغطية متميزة كالعادة يا أبطال', time: '11:43' },
    { id: 'l3', user: 'عمر الماجد', text: 'البرامج الرمضانية هذه السنة فخمة ومختلفة', time: '11:44' }
  ]);
  const [chatInput, setChatInput] = useState('');

  // Radio tab state
  const [selectedRadio, setSelectedRadio] = useState<RadioStation>(() => {
    const stations = LocalDB.getStations();
    return stations[0] || { id: 'fallback', title: 'إذاعة غير متوفرة', frequency: '90 FM', image: '', streamUrl: '' };
  });
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [radioVolume, setRadioVolume] = useState(70);

  // Real Audio Streaming playback for Radio Stations
  const radioAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Instantiate audio object if not exists
    if (!radioAudioRef.current) {
      radioAudioRef.current = new Audio();
    }
    
    const audio = radioAudioRef.current;
    
    if (isRadioPlaying && selectedRadio?.streamUrl) {
      // If src changed or was empty, set new src
      if (audio.src !== selectedRadio.streamUrl) {
        audio.src = selectedRadio.streamUrl;
      }
      audio.volume = radioVolume / 100;
      audio.play().catch(err => {
        console.log("Audio play error:", err);
      });
    } else {
      audio.pause();
    }
    
    return () => {
      // Cleanup: pause audio when component unmounts
    };
  }, [isRadioPlaying, selectedRadio?.streamUrl]);

  // Adjust volume separately
  useEffect(() => {
    if (radioAudioRef.current) {
      radioAudioRef.current.volume = radioVolume / 100;
    }
  }, [radioVolume]);

  // Stop radio playing if navigating away to non-radio tab (optional, but requested for control/players)
  useEffect(() => {
    if (activeTab !== 'radio' && isRadioPlaying) {
      setIsRadioPlaying(false);
      if (radioAudioRef.current) {
        radioAudioRef.current.pause();
      }
    }
  }, [activeTab]);

  const handleReloadDB = () => {
    const updatedShows = LocalDB.getShows();
    setDbShows(updatedShows);
    const updatedSlides = LocalDB.getSlides();
    setDbSlides(updatedSlides);
    const updatedChannels = LocalDB.getChannels();
    setDbChannels(updatedChannels);
    const updatedStations = LocalDB.getStations();
    setDbStations(updatedStations);
    const updatedRecipes = LocalDB.getRecipes();
    setDbRecipes(updatedRecipes);
    
    // Sync selections if missing
    if (updatedChannels.length > 0 && !updatedChannels.some(c => c.id === selectedChannel.id)) {
      setSelectedChannel(updatedChannels[0]);
    }
    if (updatedStations.length > 0 && !updatedStations.some(s => s.id === selectedRadio.id)) {
      setSelectedRadio(updatedStations[0]);
    }
  };

  // Load state from LocalStorage on mount
  useEffect(() => {
    // Favorites
    const storedFavs = localStorage.getItem('estiraha_favs');
    if (storedFavs) {
      setFavorites(JSON.parse(storedFavs));
    }

    // Auth User
    const storedUser = localStorage.getItem('estiraha_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  // Sync with Firebase updates in real-time
  useEffect(() => {
    window.addEventListener('db-sync', handleReloadDB);
    return () => {
      window.removeEventListener('db-sync', handleReloadDB);
    };
  }, [selectedChannel, selectedRadio]);

  // Sync favorites to LocalStorage
  const handleToggleFavorite = (showId: string) => {
    let updated: string[];
    if (favorites.includes(showId)) {
      updated = favorites.filter(id => id !== showId);
    } else {
      updated = [...favorites, showId];
    }
    setFavorites(updated);
    localStorage.setItem('estiraha_favs', JSON.stringify(updated));
  };

  // Auth Handling
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput.trim()) return;

    if (emailInput.trim() === 'admin' && passwordInput.trim() === 'admin') {
      const user = { email: 'admin' };
      setCurrentUser(user);
      localStorage.setItem('estiraha_user', JSON.stringify(user));
      setAuthSuccessMsg('مرحباً بك يا مدير المنصة! تم تسجيل دخول لوحة التحكم بنجاح.');
      
      setTimeout(() => {
        setActiveTab('admin');
      }, 1000);
    } else {
      const user = { email: emailInput };
      setCurrentUser(user);
      localStorage.setItem('estiraha_user', JSON.stringify(user));
      setAuthSuccessMsg('تم تسجيل الدخول بنجاح! أهلاً بك في منصتك المميزة.');
    }
    
    setTimeout(() => {
      setIsAuthModalOpen(false);
      setAuthSuccessMsg('');
    }, 2000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('estiraha_user');
  };

  // Add live stream chat comment
  const handleSendLiveComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const comment = {
      id: `live_c_${Date.now()}`,
      user: currentUser ? currentUser.email.split('@')[0] : 'زائر كريم',
      text: chatInput,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };

    setLiveChatComments(prev => [...prev, comment]);
    setChatInput('');

    // Generate automatic simulated bot comment after a small delay
    setTimeout(() => {
      const bots = [
        { user: 'ماجد الأحمد', text: 'فعلاً، أتفق معكم تماماً!' },
        { user: 'دلال الحربي', text: 'مسلسلات استراحة الأمير نت هي الأفضل دائماً.' },
        { user: 'خالد العنزي', text: 'مستوى البث رائع جداً وبدون أي تقطيع.' }
      ];
      const selectedBot = bots[Math.floor(Math.random() * bots.length)];
      setLiveChatComments(prev => [
        ...prev,
        {
          id: `live_bot_${Date.now()}`,
          user: selectedBot.user,
          text: selectedBot.text,
          time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 3000);
  };

  // Dynamically computed categories based on database contents
  const dbFeaturedShows = dbShows.filter(s => {
    if (s.isFeatured === true) return true;
    if (s.isFeatured === false) return false;
    return s.tag === 'مميز' || s.category.includes('مميز') || s.id.startsWith('featured') || (s.rating !== undefined && s.rating >= 9.2);
  }).slice(0, 10);
  const dbPopularShows = dbShows.filter(s => s.rating >= 8.8 || s.id.startsWith('popular')).slice(0, 10);
  const dbRamadanShows = dbShows.filter(s => s.category.includes('رمضان') || s.category.includes('رمضانيات') || s.tag?.includes('رمضان') || s.id.startsWith('ramadan')).slice(0, 10);
  const dbGulfShows = dbShows.filter(s => s.category.includes('خليج') || s.category.includes('سعودي') || s.id.startsWith('gulf')).slice(0, 10);
  const dbBollywoodShows = dbShows.filter(s => s.category.includes('بوليوود') || s.category.includes('هندي') || s.id.startsWith('bollywood')).slice(0, 10);
  const dbTurkishShows = dbShows.filter(s => 
    s.type === 'مسلسل' && 
    (s.category.includes('تركي') || s.tag?.includes('تركي') || s.id.startsWith('turkish') || s.category.includes('تركيا'))
  ).slice(0, 10);

  // Filter shows based on active tab and search query
  const getFilteredShows = () => {
    let shows = dbShows;

    if (activeTab === 'movies') {
      shows = dbShows.filter(s => s.type === 'فيلم');
    } else if (activeTab === 'series') {
      shows = dbShows.filter(s => s.type === 'مسلسل');
    } else if (activeTab === 'favorites') {
      shows = dbShows.filter(s => favorites.includes(s.id));
    }

    if (searchQuery.trim()) {
      shows = shows.filter(s => 
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return shows;
  };

  const getBadgeStyles = (color?: string) => {
    switch (color) {
      case 'rose':
        return 'bg-rose-600/90 border-rose-500/50 text-white';
      case 'blue':
        return 'bg-blue-600/90 border-blue-500/50 text-white';
      case 'emerald':
        return 'bg-emerald-600/90 border-emerald-500/50 text-white';
      case 'amber':
        return 'bg-amber-600/90 border-amber-500/50 text-white';
      case 'purple':
        return 'bg-purple-600/90 border-purple-500/50 text-white';
      default:
        return 'bg-rose-600/90 border-rose-500/50 text-white';
    }
  };

  const renderShowCard = (show: Show, defaultTag?: string) => {
    return (
      <div
        key={show.id}
        onClick={() => handleShowClick(show)}
        className="group relative aspect-[2/3] overflow-hidden rounded-xl border border-gray-800 hover:border-primary/50 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-primary/10 hover:scale-[1.03]"
        id={`show-card-${show.id}`}
      >
        {/* Card Image */}
        <img 
          src={show.image} 
          alt={show.title} 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" 
        />
        
        {/* Elegant Always-Visible bottom title overlay */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pt-10 pb-3.5 px-3 transition-all duration-300 group-hover:opacity-0 flex flex-col justify-end text-right z-10 pointer-events-none">
          <h3 className="font-bold text-white text-xs sm:text-sm leading-tight line-clamp-2" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.95)' }}>
            {show.title}
          </h3>
        </div>

        {/* Interactive full hover info overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-right z-15">
          <span className="text-[10px] text-primary font-bold uppercase tracking-wide mb-1 block">
            {show.category}
          </span>
          <h3 className="font-bold text-white text-sm md:text-base leading-snug">{show.title}</h3>
          <div className="flex items-center gap-2 mt-2 justify-end flex-wrap">
            <span className="text-[10px] bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded-full font-bold">
              {defaultTag || show.tag || (show.type === 'مسلسل' ? 'مسلسل' : 'فيلم')}
            </span>
            <span className="text-[10px] text-gray-300">{show.year}</span>
          </div>
        </div>
        
        {/* Rating indicator (top right) */}
        {show.rating && (
          <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-amber-400 flex items-center gap-1 border border-gray-800 z-10">
            <Star className="w-3 h-3 fill-current text-amber-400" />
            <span>{show.rating}</span>
          </div>
        )}

        {/* Custom Badge Tag (top left) - مدبلج / مترجم */}
        {show.showBadge && show.badgeText && (
          <div className={`absolute top-2 left-2 backdrop-blur-sm px-2.5 py-0.5 rounded text-[10px] font-black border shadow-lg z-10 ${getBadgeStyles(show.badgeColor)}`}>
            {show.badgeText}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col font-sans selection:bg-primary selection:text-white pb-16 md:pb-0">
      
      {/* 1. Navbar Header */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onSearchClick={() => setIsSearchOpen(true)}
        currentUser={currentUser}
        onAuthClick={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main content wrapper */}
      <main className="flex-grow pt-16">
        
        {/* VIEW: HOME PAGE */}
        {activeTab === 'home' && (
          <div className="space-y-0">
            {/* Hero Banner Slider */}
            <HeroSlider 
              slides={dbSlides} 
              onPlayClick={(slide) => handleSlideClick(slide)}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
            />

            {/* A. CATEGORIES / COMPASS SEARCH */}
            <section className="py-10 bg-[#0F172A] border-t border-gray-900/60">
              <div className="container mx-auto px-4">
                <div className="flex items-center gap-2 mb-8">
                  <Compass className="w-5 h-5 text-primary animate-spin" style={{ animationDuration: '6s' }} />
                  <h2 className="text-xl md:text-2xl font-bold text-white">تصفح التصنيفات المفضلة لديك</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                  {[
                    { id: 'romantic', name: 'رومانسي', icon: Heart, desc: 'أرقى المشاعر', color: 'hover:border-rose-500/50 hover:bg-rose-950/20 text-rose-400' },
                    { id: 'action', name: 'أكشن', icon: Flame, desc: 'إثارة لا تنتهي', color: 'hover:border-orange-500/50 hover:bg-orange-950/20 text-orange-400' },
                    { id: 'comedy', name: 'كوميدي', icon: Laugh, desc: 'ضحك متواصل', color: 'hover:border-amber-500/50 hover:bg-amber-950/20 text-amber-400' },
                    { id: 'horror', name: 'رعب وإثارة', icon: ShieldAlert, desc: 'تشويق حابس للأنفاس', color: 'hover:border-purple-500/50 hover:bg-purple-950/20 text-purple-400' },
                    { id: 'drama', name: 'دراما اجتماعية', icon: Film, desc: 'قصص واقعية مذهلة', color: 'hover:border-indigo-500/50 hover:bg-indigo-950/20 text-indigo-400' },
                    { id: 'adventure', name: 'مغامرات وحكايات', icon: Compass, desc: 'عوالم خيالية رحبة', color: 'hover:border-teal-500/50 hover:bg-teal-950/20 text-teal-400' },
                  ].map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setSearchQuery(cat.name);
                          setActiveTab('movies');
                        }}
                        className={`bg-[#1E293B]/40 hover:bg-[#1E293B]/80 p-5 rounded-xl border border-gray-800 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer ${cat.color}`}
                      >
                        <div className="w-12 h-12 rounded-full bg-gray-900/60 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 shadow-md">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="font-bold text-sm text-gray-100">{cat.name}</span>
                        <span className="text-[10px] text-gray-500 mt-1">{cat.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* NEW SECTION: URGENT NEWS AND LIVE BROADCAST CHANNELS */}
            <section className="py-12 bg-gray-950/60 border-t border-gray-900/60" dir="rtl">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-red-600 rounded-full animate-pulse" />
                    <h2 className="text-xl md:text-2xl font-black text-white">الأخبار العاجلة وقنوات البث المباشر 🔴</h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('live')}
                    className="text-primary hover:text-white transition-colors flex items-center gap-1 text-sm font-bold cursor-pointer"
                  >
                    <span>عرض كل البث</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                  {dbChannels.slice(0, 4).map((channel) => (
                    <div
                      key={'live-home-' + channel.id}
                      onClick={() => {
                        setSelectedChannel(channel);
                        setActiveTab('live');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="bg-[#1E293B]/30 hover:bg-[#1E293B]/70 rounded-2xl p-3.5 border border-gray-800 hover:border-red-500/30 transition-all duration-300 cursor-pointer flex flex-col justify-between group shadow-lg"
                    >
                      <div>
                        <div className="relative overflow-hidden rounded-xl mb-3 aspect-video bg-gray-950 shadow-md">
                          <img 
                            src={channel.image} 
                            alt={channel.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute top-2 right-2 bg-red-600 text-white text-[9px] font-black px-2 py-1 rounded shadow-md flex items-center gap-1">
                            <span className="w-1 h-1 bg-white rounded-full animate-ping" />
                            <span>بث مباشر</span>
                          </span>
                        </div>
                        <h3 className="font-extrabold text-sm text-gray-100 group-hover:text-primary transition-colors duration-300 mb-1">
                          {channel.title}
                        </h3>
                        <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed mb-4">{channel.description}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedChannel(channel);
                          setActiveTab('live');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-full py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-[11px] font-black rounded-xl transition-all duration-300 shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current animate-pulse" />
                        <span>مشاهدة البث</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* NEW SECTION: RADIO AUDIO STATIONS */}
            <section className="py-12 bg-[#0F172A] border-t border-gray-900/60" dir="rtl">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-amber-500 rounded-full animate-pulse" />
                    <h2 className="text-xl md:text-2xl font-black text-white">إذاعات الراديو الصوتية المباشرة 📻</h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('radio')}
                    className="text-primary hover:text-white transition-colors flex items-center gap-1 text-sm font-bold cursor-pointer"
                  >
                    <span>عرض كل الإذاعات</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {dbStations.slice(0, 4).map((station) => (
                    <div
                      key={'station-home-' + station.id}
                      onClick={() => {
                        setSelectedRadio(station);
                        setIsRadioPlaying(true);
                        setActiveTab('radio');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="bg-gray-950/40 hover:bg-gray-950/90 rounded-2xl p-4 border border-gray-800 hover:border-amber-500/30 transition-all duration-300 cursor-pointer text-center flex flex-col items-center group relative overflow-hidden shadow-lg"
                    >
                      <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-300 shadow-inner">
                        <img 
                          src={station.image} 
                          alt={station.title} 
                          className="w-10 h-10 rounded-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <h3 className="font-extrabold text-sm text-gray-100 group-hover:text-amber-400 transition-colors duration-300">
                        {station.title}
                      </h3>
                      <span className="text-[10px] text-amber-500 font-bold font-mono mt-1 bg-amber-500/10 px-2 py-0.5 rounded-full">
                        {station.frequency}
                      </span>
                      <p className="text-[9px] text-gray-500 mt-2 line-clamp-2 leading-relaxed">{station.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* B. FEATURED SHOWS (المسلسلات المميزة) */}
            <section className="py-12 bg-gray-950">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-primary rounded-full" />
                    <h2 className="text-xl md:text-2xl font-bold text-white">المسلسلات المميزة</h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('series')}
                    className="text-primary hover:text-white transition-colors flex items-center gap-1 text-sm font-medium cursor-pointer"
                  >
                    <span>عرض الكل</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
                  {dbFeaturedShows.map((show) => renderShowCard(show, show.tag || 'مميز'))}
                </div>
              </div>
            </section>

            {/* C. POPULAR SHOWS (الأكثر مشاهدة) */}
            <section className="py-12 bg-[#0F172A] border-t border-gray-900/60">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-primary rounded-full animate-pulse" />
                    <h2 className="text-xl md:text-2xl font-bold text-white">الأكثر مشاهدة وشعبية</h2>
                  </div>
                  <div className="flex gap-2">
                    <button className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-white border border-gray-800 rounded-full hover:bg-gray-800/40 transition-all cursor-pointer">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <button className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-white border border-gray-800 rounded-full hover:bg-gray-800/40 transition-all cursor-pointer">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
                  {dbPopularShows.map((show) => renderShowCard(show, 'دراما الأكثر شعبية'))}
                </div>
              </div>
            </section>

            {/* D. RAMADAN SPECIALS (مسلسلات رمضان) */}
            <section className="py-12 bg-gray-950">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                    <h2 className="text-xl md:text-2xl font-bold text-amber-400 font-sans">باقة مسلسلات رمضان المبارك</h2>
                  </div>
                  <button
                    onClick={() => {
                      setSearchQuery('رمضان');
                      setActiveTab('series');
                    }}
                    className="text-primary hover:text-white transition-colors flex items-center gap-1 text-sm font-medium cursor-pointer"
                  >
                    <span>عرض الكل</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
                  {dbRamadanShows.map((show) => renderShowCard(show, 'باقة رمضان'))}
                </div>
              </div>
            </section>

            {/* E. GULF SERIES (مسلسلات خليجية) */}
            <section className="py-12 bg-[#0F172A] border-t border-gray-900/60">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-primary rounded-full" />
                    <h2 className="text-xl md:text-2xl font-bold text-white">مسلسلات خليجية مميزة</h2>
                  </div>
                  <button
                    onClick={() => {
                      setSearchQuery('خليج');
                      setActiveTab('series');
                    }}
                    className="text-primary hover:text-white transition-colors flex items-center gap-1 text-sm font-medium cursor-pointer"
                  >
                    <span>عرض الكل</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
                  {dbGulfShows.map((show) => renderShowCard(show, 'دراما خليجية'))}
                </div>
              </div>
            </section>

            {/* F. BOLLYWOOD ENTHUSIAST (أفضل أفلام بوليوود) */}
            <section className="py-12 bg-gray-950">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-amber-400 rounded-full" />
                    <h2 className="text-xl md:text-2xl font-bold text-white">روائع سينما بوليوود الهندية</h2>
                  </div>
                  <button
                    onClick={() => {
                      setSearchQuery('بوليوود');
                      setActiveTab('movies');
                    }}
                    className="text-primary hover:text-white transition-colors flex items-center gap-1 text-sm font-medium cursor-pointer"
                  >
                    <span>عرض الكل</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
                  {dbBollywoodShows.map((show) => renderShowCard(show, 'بوليوود الهندية'))}
                </div>
              </div>
            </section>

            {/* TURKISH SERIES SECTION (المسلسلات التركية) */}
            <section className="py-12 bg-gray-900/40 border-t border-gray-950">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-rose-500 rounded-full" />
                    <h2 className="text-xl md:text-2xl font-bold text-white">الدراما والمسلسلات التركية</h2>
                  </div>
                  <button
                    onClick={() => {
                      setSearchQuery('تركي');
                      setActiveTab('series');
                    }}
                    className="text-primary hover:text-white transition-colors flex items-center gap-1 text-sm font-medium cursor-pointer"
                  >
                    <span>عرض الكل</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
                  {dbTurkishShows.map((show) => (
                    <div
                      key={show.id}
                      onClick={() => handleShowClick(show)}
                      className="group relative aspect-[2/3] overflow-hidden rounded-xl border border-gray-800 hover:border-primary/50 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-primary/10 hover:scale-[1.03]"
                    >
                      <img src={show.image} alt={show.title} className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                        <span className="text-[10px] text-primary font-bold mb-1">
                          {show.category}
                        </span>
                        <h3 className="font-bold text-white text-sm md:text-base leading-snug">{show.title}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full font-bold">
                            مسلسل تركي
                          </span>
                        </div>
                      </div>
                      
                      {show.rating && (
                        <div className="absolute top-2 right-2 bg-primary text-white text-[10px] font-extrabold px-2 py-0.5 rounded shadow">
                          {show.rating}
                        </div>
                      )}
                    </div>
                  ))}
                  {dbTurkishShows.length === 0 && (
                    <div className="col-span-full py-12 text-center text-gray-500 text-sm">
                      لا توجد مسلسلات تركية مضافة حالياً. يمكنك إضافة مسلسلات تركية من لوحة التحكم.
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* G. RAMADAN RECIPES (طبخات رمضان) */}
            <section className="py-12 bg-[#0F172A] border-t border-gray-900/60">
              <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                    <h2 className="text-xl md:text-2xl font-bold text-white">طبخات ووصفات رمضان الشهية</h2>
                  </div>
                  <span className="text-xs text-gray-400">وصفات غنية وسهلة لمائدة إفطارك</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {dbRecipes.map((recipe) => (
                    <div
                      key={recipe.id}
                      onClick={() => handleRecipeClick(recipe)}
                      className="bg-gray-900/40 border border-gray-800 hover:border-emerald-500/40 rounded-xl overflow-hidden transition-all duration-300 cursor-pointer shadow-lg hover:shadow-emerald-500/5 group hover:scale-[1.02]"
                    >
                      <div className="relative aspect-video overflow-hidden">
                        <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm text-emerald-400 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border border-gray-800">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{recipe.time}</span>
                        </div>
                      </div>
                      <div className="p-4 space-y-2">
                        <h3 className="font-bold text-base text-gray-100 group-hover:text-primary transition-colors line-clamp-1">{recipe.title}</h3>
                        <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">{recipe.description}</p>
                        <div className="flex justify-between items-center pt-3 border-t border-gray-800/60">
                          <span className="text-[10px] text-emerald-500 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full">وصفة متكاملة</span>
                          <span className="text-xs text-primary hover:text-white transition-colors font-bold flex items-center gap-1">
                            <span>عرض المقادير</span>
                            <ChevronLeft className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

          </div>
        )}


        {/* VIEW: STANDALONE LIVE STREAM VIEW */}
        {activeTab === 'live' && (
          <div className="container mx-auto px-4 py-8 max-w-6xl">
            {/* Split layout: player + sidebar channel list */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Main Column: Player and simulated active Chat board */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Visual Video Streaming Box */}
                <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-gray-800 shadow-2xl">
                  <LiveChannelPlayer 
                    streamUrl={selectedChannel.streamUrl}
                    title={selectedChannel.title}
                  />
                  
                  {/* Streaming status overlay */}
                  <div className="absolute top-3 right-3 bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-lg animate-pulse">
                    <span className="w-1.5 h-1.5 bg-white rounded-full" />
                    <span>بث مباشر</span>
                  </div>
                </div>

                {/* Info */}
                <div className="bg-gray-900/40 p-5 rounded-xl border border-gray-800 space-y-3">
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full" />
                        <span>{selectedChannel.title}</span>
                      </h2>
                      <p className="text-xs text-gray-400 mt-1">{selectedChannel.description}</p>
                    </div>
                    <span className="text-xs bg-red-600/15 text-red-500 font-bold px-3 py-1.5 rounded-full border border-red-500/20">
                      {selectedChannel.viewersCount} مشاهد الآن
                    </span>
                  </div>

                  {/* Guide list */}
                  <div className="pt-4 border-t border-gray-800 space-y-3">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-wider">جدول البرامج اليومي</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {selectedChannel.programGuide?.map((guide, idx) => (
                        <div key={idx} className="bg-[#1E293B]/40 p-3 rounded-lg border border-gray-800 flex items-center gap-3">
                          <span className="text-xs text-amber-400 font-mono font-bold shrink-0">{guide.time}</span>
                          <span className="text-xs text-gray-200 line-clamp-1">{guide.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Sidebar Column: Other Live Channels & Chat commentary box */}
              <div className="space-y-6">
                
                {/* Live Channels selector list */}
                <div className="bg-gray-900/60 p-5 rounded-xl border border-gray-800 space-y-4">
                  <h3 className="font-bold text-sm text-gray-200 pb-2 border-b border-gray-800">قنوات البث المباشر المتاحة</h3>
                  <div className="space-y-3">
                    {dbChannels.map((chan) => (
                      <button
                        key={chan.id}
                        onClick={() => {
                          setSelectedChannel(chan);
                          // Reset chat with beautiful fresh dummy chats
                          setLiveChatComments([
                            { id: 'l1', user: 'عمر القحطاني', text: `أتابع الآن ${chan.title}، جودة رائعة!`, time: '11:42' },
                            { id: 'l2', user: 'شروق الحربي', text: 'عمل متميز وتغطية شاملة تليق بالمنصة.', time: '11:43' }
                          ]);
                        }}
                        className={`w-full text-right p-3 rounded-xl border transition-all duration-300 flex items-center gap-3 cursor-pointer ${
                          selectedChannel.id === chan.id
                            ? 'bg-primary/20 border-primary text-white'
                            : 'bg-gray-800/30 hover:bg-gray-800 border-transparent text-gray-300'
                        }`}
                      >
                        <div className="w-14 aspect-video rounded-lg overflow-hidden shrink-0 border border-gray-800">
                          <img src={chan.image} alt={chan.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-grow min-w-0">
                          <span className="text-xs font-bold block truncate">{chan.title}</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5 truncate">{chan.description}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated Chat board */}
                <div className="bg-gray-900/60 p-5 rounded-xl border border-gray-800 flex flex-col h-[350px]">
                  <h3 className="font-bold text-sm text-gray-200 pb-2 border-b border-gray-800 mb-3 flex justify-between items-center">
                    <span>دردشة البث المباشرة</span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                  </h3>

                  {/* Messages container */}
                  <div className="flex-grow overflow-y-auto space-y-3 mb-4 pr-1">
                    {liveChatComments.map((comment) => (
                      <div key={comment.id} className="text-xs">
                        <div className="flex items-baseline gap-2 mb-0.5">
                          <span className="font-extrabold text-primary">{comment.user}</span>
                          <span className="text-[9px] text-gray-500">{comment.time}</span>
                        </div>
                        <p className="text-gray-300 bg-gray-800/40 px-2.5 py-1.5 rounded-lg inline-block text-right max-w-full leading-normal">
                          {comment.text}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Post Chat form */}
                  <form onSubmit={handleSendLiveComment} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="شارِك برأيك في الدردشة الحية..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="bg-gray-800 text-white text-xs border border-gray-700 rounded-lg px-3 py-2 flex-grow focus:outline-none focus:border-primary"
                      required
                    />
                    <button
                      type="submit"
                      className="bg-primary hover:bg-opacity-95 text-white p-2 rounded-lg transition-all cursor-pointer flex items-center justify-center shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>

              </div>

            </div>
          </div>
        )}


        {/* VIEW: STANDALONE MOVIES & SERIES LIST */}
        {(activeTab === 'movies' || activeTab === 'series' || activeTab === 'favorites') && (
          <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
            
            {/* Heading and Filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-800/80">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  {activeTab === 'movies' && <><Film className="text-primary w-6 h-6" /><span>أرشيف الأفلام السينمائية</span></>}
                  {activeTab === 'series' && <><Monitor className="text-primary w-6 h-6" /><span>أقوى المسلسلات العربية</span></>}
                  {activeTab === 'favorites' && <><Heart className="text-primary w-6 h-6 fill-current" /><span>قائمتي المفضلة</span></>}
                </h1>
                <p className="text-xs text-gray-400 mt-1">تصفح وشاهد بدقة فائقة وبدون إعلانات فواصل مجهدة.</p>
              </div>

              {/* Instant Search input inside library */}
              <div className="relative w-full md:max-w-xs">
                <input
                  type="text"
                  placeholder="ابحث بالاسم، المخرج أو التصنيف..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#1E293B]/60 text-white text-xs px-4 py-3 pr-10 rounded-lg border border-gray-800 focus:outline-none focus:border-primary placeholder-gray-500"
                />
                <Search className="absolute right-3.5 top-3 w-4 h-4 text-gray-500" />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute left-3 top-3.5 text-gray-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Main grid shows */}
            {getFilteredShows().length === 0 ? (
              <div className="text-center py-24 space-y-4 max-w-md mx-auto">
                <Bookmark className="w-16 h-16 text-primary/20 mx-auto animate-bounce" />
                <h3 className="font-bold text-lg text-gray-200">لا توجد نتائج مطابقة لبحثك</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  تأكد من كتابة أحرف الكلمات بشكل صحيح أو تصفح الأقسام الرئيسية للعثور على المحتويات المميزة.
                </p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="bg-primary hover:bg-opacity-90 text-white px-5 py-2 rounded-md text-xs font-bold transition-all cursor-pointer"
                >
                  إعادة تعيين البحث
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {getFilteredShows().map((show) => renderShowCard(show))}
              </div>
            )}

          </div>
        )}


        {/* VIEW: IMMERSIVE ARABIC RADIO FM TUNER */}
        {activeTab === 'radio' && (
          <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-2xl md:text-3xl font-extrabold text-amber-400 font-sans tracking-wide">أثير إذاعات الراديو العربية</h1>
              <p className="text-xs text-gray-400">استمع لآيات القرآن الكريم والمنوعات الإخبارية والرياضية العطرة مباشرة وبدون تقطّع.</p>
            </div>

            {/* Visual FM Tuner Main Panel */}
            <div className="bg-gradient-to-br from-gray-900 via-[#1E293B]/40 to-gray-950 p-6 md:p-8 rounded-2xl border border-gray-800 shadow-2xl grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              
              {/* Tuner screen - scale animation - wave visualizer */}
              <div className="md:col-span-2 space-y-6">
                
                {/* Visualizer and Digital scale display */}
                <div className="bg-black/80 rounded-xl p-5 border border-gray-800 text-center space-y-4 relative overflow-hidden shadow-inner min-h-[160px] flex flex-col justify-center">
                  
                  {/* Subtle retro overlay grid lines */}
                  <div className="absolute inset-0 bg-radial-gradient opacity-10 pointer-events-none" />

                  {isRadioPlaying ? (
                    <div className="space-y-4">
                      {/* Active wave simulation */}
                      <div className="flex items-end justify-center gap-1.5 h-16">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((i) => (
                          <span
                            key={i}
                            className="w-1 bg-primary rounded-full animate-bounce"
                            style={{
                              height: `${Math.floor(Math.random() * 50) + 15}px`,
                              animationDuration: `${Math.floor(Math.random() * 800) + 600}ms`,
                              animationDelay: `${i * 50}ms`
                            }}
                          />
                        ))}
                      </div>
                      <div>
                        <span className="text-primary font-mono text-3xl font-black tracking-widest">{selectedRadio.frequency}</span>
                        <h2 className="text-sm font-bold text-white mt-1">{selectedRadio.title}</h2>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 py-4">
                      <Radio className="w-12 h-12 text-gray-600 mx-auto animate-pulse" />
                      <h3 className="text-xs text-gray-400 font-bold">الراديو متوقف حالياً</h3>
                      <p className="text-[10px] text-gray-500">انقر على زر التشغيل بالأسفل لبدء الاستماع الفوري</p>
                    </div>
                  )}
                </div>

                {/* Tuner Controls and volume slider */}
                <div className="flex justify-between items-center bg-gray-900/60 p-4 rounded-xl border border-gray-800 flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsRadioPlaying(!isRadioPlaying)}
                      className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 transform active:scale-95 cursor-pointer ${
                        isRadioPlaying ? 'bg-amber-500 text-black' : 'bg-primary text-white hover:scale-105'
                      }`}
                    >
                      {isRadioPlaying ? <span className="font-bold text-xs">إيقاف</span> : <Play className="w-6 h-6 fill-current ml-1" />}
                    </button>
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold">الحالة</span>
                      <span className="text-xs font-bold text-white">{isRadioPlaying ? 'جاري البث الحي...' : 'مستعد للبث'}</span>
                    </div>
                  </div>

                  {/* Tuning Freq changer */}
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-5 h-5 text-gray-400" />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={radioVolume}
                      onChange={(e) => setRadioVolume(Number(e.target.value))}
                      className="w-24 md:w-32 h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>
                </div>

              </div>

              {/* Radio Channels Sidebar selection */}
              <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 space-y-3">
                <h3 className="font-bold text-xs text-gray-300 pb-2 border-b border-gray-800 uppercase tracking-wide">الإذاعات المتوفرة</h3>
                <div className="space-y-2">
                  {dbStations.map((station) => (
                    <button
                      key={station.id}
                      onClick={() => {
                        setSelectedRadio(station);
                        setIsRadioPlaying(true);
                      }}
                      className={`w-full text-right p-3 rounded-lg border text-xs transition-all flex items-center justify-between cursor-pointer ${
                        selectedRadio.id === station.id
                          ? 'bg-primary/20 border-primary text-white'
                          : 'bg-gray-800/20 hover:bg-gray-800/40 border-transparent text-gray-300'
                      }`}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold">{station.title}</span>
                        <span className="text-[10px] text-gray-500">{station.description.slice(0, 30)}...</span>
                      </div>
                      <span className="font-mono text-[10px] bg-gray-900 px-2 py-0.5 rounded-full text-primary font-bold">
                        {station.frequency}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Description panel */}
            <div className="bg-[#1E293B]/30 p-5 rounded-xl border border-gray-800 space-y-2">
              <h3 className="font-bold text-sm text-gray-200">حول إذاعة: {selectedRadio.title} ({selectedRadio.frequency})</h3>
              <p className="text-xs text-gray-300 leading-relaxed">{selectedRadio.description}</p>
            </div>
          </div>
        )}

        {/* VIEW: SHOW/MEDIA DETAILS PAGE */}
        {activeTab === 'show-detail' && selectedShow && (
          <div className="container mx-auto py-4">
            <CinemaModal 
              show={selectedShow} 
              onClose={() => {
                setActiveTab(prevTab);
                setSelectedShow(null);
              }} 
            />
          </div>
        )}

        {/* VIEW: RECIPE DETAILS PAGE */}
        {activeTab === 'recipe-detail' && selectedRecipe && (
          <div className="container mx-auto py-4">
            <RecipeModal 
              recipe={selectedRecipe} 
              onClose={() => {
                setActiveTab(prevTab);
                setSelectedRecipe(null);
              }} 
            />
          </div>
        )}

        {/* VIEW: ADMIN DASHBOARD */}
        {activeTab === 'admin' && (
          <AdminDashboard 
            onDataChange={handleReloadDB} 
            onClose={() => setActiveTab('home')} 
          />
        )}

      </main>

      {/* 2. Legal Footer */}
      <Footer />

      {/* 3. Mobile Navigation Dock */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />


      {/* MODAL: FULL-SCREEN INTERACTIVE SEARCH */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[210] bg-[#0F172A]/98 backdrop-blur-md p-4 flex flex-col"
          >
            <div className="container mx-auto max-w-4xl py-6 flex flex-col h-full">
              {/* Close row */}
              <div className="flex justify-end mb-6">
                <button
                  onClick={() => {
                    setIsSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white bg-gray-800/60 rounded-full transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Large search input */}
              <div className="relative mb-8">
                <input
                  type="text"
                  placeholder="ابدأ بكتابة اسم الفيلم، المسلسل، الطبخات الرمضانية..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-900 border-2 border-gray-800 focus:border-primary text-white text-base md:text-lg rounded-xl px-5 py-4 pr-12 focus:outline-none transition-all"
                  autoFocus
                />
                <Search className="absolute right-4.5 top-4.5 w-6 h-6 text-gray-500" />
              </div>

              {/* Live search results */}
              <div className="flex-grow overflow-y-auto pr-1 space-y-6">
                {searchQuery.trim() === '' ? (
                  <div className="text-center py-12 space-y-3">
                    <Sparkles className="w-12 h-12 text-amber-400 mx-auto animate-pulse" />
                    <h3 className="text-sm font-bold text-gray-300">جرّب البحث عن روائعنا الفنية</h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                      اكتب كلمات مثل "رمضان" أو "حياة قلبي" أو "كبسة" للعثور على المحتويات المذهلة فوراً.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-wider">نتائج البحث المكتشفة</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {getFilteredShows().map((show) => (
                        <div
                          key={show.id}
                          onClick={() => {
                            handleShowClick(show);
                            setIsSearchOpen(false);
                          }}
                          className="bg-gray-900/60 border border-gray-800 rounded-xl overflow-hidden cursor-pointer hover:border-primary/50 transition-all duration-300 p-2 text-right"
                        >
                          <div className="aspect-[2/3] rounded-lg overflow-hidden mb-2">
                            <img src={show.image} alt={show.title} className="w-full h-full object-cover object-top" />
                          </div>
                          <h4 className="font-bold text-xs text-gray-100 line-clamp-1">{show.title}</h4>
                          <span className="text-[10px] text-gray-400">{show.category}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* MODAL: AUTH / SIGN IN (PRE-POPULATED) */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[210] bg-black/85 backdrop-blur-sm p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#0F172A] w-full max-w-md rounded-2xl border border-gray-800 p-6 space-y-6 relative text-right shadow-2xl"
            >
              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-4 left-4 w-9 h-9 flex items-center justify-center text-gray-400 hover:text-white bg-gray-800/40 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center space-y-1">
                <div className="font-sans font-black text-3xl text-white flex items-center justify-center gap-1.5 mb-2 select-none" id="auth-modal-logo">
                  <span className="font-extrabold text-white">أستراحة</span>
                  <span className="bg-gradient-to-r from-amber-400 to-primary bg-clip-text text-transparent font-black">الأمير</span>
                  <span className="bg-primary/20 text-primary border border-primary/35 text-xs px-2 py-0.5 rounded font-bold">نت</span>
                </div>
                <h3 className="font-bold text-lg text-white">تسجيل الدخول للمنصة</h3>
                <p className="text-xs text-gray-400">سجل الآن للوصول لقائمتك المفضلة وكتابة التعليقات والمشاهدة بدقة عالية.</p>
              </div>

              {authSuccessMsg ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-lg text-center text-xs font-bold flex flex-col items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-emerald-400 animate-bounce" />
                  <span>{authSuccessMsg}</span>
                </div>
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-300">البريد الإلكتروني</label>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-primary text-left"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-300">كلمة المرور</label>
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-primary text-left font-mono"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-opacity-95 text-white py-3 rounded-lg font-bold text-xs transition-all duration-300 shadow-lg shadow-primary/25 cursor-pointer"
                  >
                    تسجيل الدخول الفوري
                  </button>
                </form>
              )}

              <div className="text-center pt-2">
                <span className="text-[10px] text-gray-500 block leading-normal">
                  هذا محاكي لتسجيل الدخول للحفاظ على الخصوصية. البيانات مدخلة ومثبتة محلياً لراحتك.
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* Note: CinemaModal and RecipeModal are now rendered inline under tab/view selectors */}

    </div>
  );
}
