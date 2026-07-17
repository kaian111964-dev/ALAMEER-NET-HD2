import React, { useState, useEffect, useRef, useMemo } from 'react';
import { db } from '../firebase';
import { ref, onValue } from 'firebase/database';
import { 
  Play, Film, Tv, MonitorPlay, Sword, Zap, ChevronLeft, ChevronRight, 
  Star, Info, User, Search, X, Server, AlertCircle, Sparkles, 
  Download, DownloadCloud, Bell, LogOut, Heart, Smile, Ghost, Compass, Flame, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import UserProfileModal from './UserProfileModal';
import RatingSystem from './RatingSystem';
import ChannelReportModal from './ChannelReportModal';
import { getChannelImage } from './CategoryPage';

function getCategoryIcon(iconName?: string) {
  switch (iconName) {
    case 'Tv': return <Tv className="w-6 h-6 sm:w-8 sm:h-8" />;
    case 'Film': return <Film className="w-6 h-6 sm:w-8 sm:h-8" />;
    case 'MonitorPlay': return <MonitorPlay className="w-6 h-6 sm:w-8 sm:h-8" />;
    case 'Zap': return <Zap className="w-6 h-6 sm:w-8 sm:h-8" />;
    case 'Sword': return <Sword className="w-6 h-6 sm:w-8 sm:h-8" />;
    case 'Smile': return <Smile className="w-6 h-6 sm:w-8 sm:h-8" />;
    case 'Sparkles': return <Sparkles className="w-6 h-6 sm:w-8 sm:h-8" />;
    default: return <Tv className="w-6 h-6 sm:w-8 sm:h-8" />;
  }
}

const featuredShows = [
  {
    name: "نور الحياة",
    image: "https://public.readdy.ai/ai/img_res/90ba323f7bd152246ab776022acaad17.jpg",
    badge: "جديد",
    year: "2025",
    category: "series",
    description: "دراما اجتماعية شيقة حول صراعات الحياة اليومية والبحث عن الأمل في ظل التحديات المعاصرة."
  },
  {
    name: "قصة حب",
    image: "https://public.readdy.ai/ai/img_res/2421b638d12eefeaa0dbea0d4b24f67a.jpg",
    badge: "دراما",
    year: "2025",
    category: "series",
    description: "رواية رومانسية مثيرة تحكي قصة قلبين يتحديان الصعاب والتقاليد الاجتماعية للاجتماع معاً."
  },
  {
    name: "الوعد",
    image: "https://public.readdy.ai/ai/img_res/2b496217a926548f74be86e10a4a5c65.jpg",
    badge: "رومانسي",
    year: "2024",
    category: "series",
    description: "بين الوفاء بالعهد وخيانة الأصدقاء، تنشأ صراعات عائلية تهدد بتدمير كل شيء."
  },
  {
    name: "سر الماضي",
    image: "https://public.readdy.ai/ai/img_res/924a8330e533f82265a6fc5214a12d54.jpg",
    badge: "غموض",
    year: "2025",
    category: "series",
    description: "يكتشف بطل القصة صندوقاً قديماً يكشف أسراراً غامضة عن عائلته قد تغير مجرى حياته للأبد."
  },
  {
    name: "ليالي الشرق",
    image: "https://public.readdy.ai/ai/img_res/a7fbeec12bd229a29a929f4f151403f1.jpg",
    badge: "تاريخي",
    year: "2024",
    category: "series",
    description: "ملحمة تاريخية تأخذنا في رحلة إلى العصور الوسطى للتعرف على صراعات الحكم والولاء."
  }
];

const popularShows = [
  {
    name: "أميرة القلوب",
    image: "https://public.readdy.ai/ai/img_res/204daa0a1b2ab3ffb52813fcef88998a.jpg",
    rating: "9.8",
    badge: "رومانسي",
    category: "series",
    description: "قصة فتاة بسيطة تجد نفسها فجأة في قصر ملكي محاطة بالمؤامرات والقلوب الطامعة."
  },
  {
    name: "رجل الأعمال",
    image: "https://public.readdy.ai/ai/img_res/ef73d6f5efb5c99e1d1dd9fb97169fb0.jpg",
    rating: "9.5",
    badge: "دراما",
    category: "series",
    description: "رحلة كفاح وصعود مليئة بالإثارة والصفقات الغامضة التي تحبس الأنفاس."
  },
  {
    name: "قصة عشق",
    image: "https://public.readdy.ai/ai/img_res/3241ff4578e8139939b5c817470a4a64.jpg",
    rating: "9.3",
    badge: "رومانسي",
    category: "series",
    description: "رومانسية تركية ساحرة بين رجل أعمال ثري وفتاة ريفية طموحة تبحث عن ذاتها."
  },
  {
    name: "سيدة القصر",
    image: "https://public.readdy.ai/ai/img_res/a9a446104b6de0aa06df6a452e35bcd1.jpg",
    rating: "9.1",
    badge: "دراما",
    category: "series",
    description: "عندما تؤول إدارة ثروة طائلة لامرأة قوية، تشتعل حرب عائلية لا ترحم أحداً."
  },
  {
    name: "فارس الشرق",
    image: "https://public.readdy.ai/ai/img_res/c6cac5d9068982b357ecdf5c717e0201.jpg",
    rating: "8.9",
    badge: "مغامرة",
    category: "series",
    description: "مغامرة مثيرة في قلب الصحراء للبحث عن الكنز المفقود ومواجهة قطاع الطرق."
  }
];

const ramadanShows = [
  {
    name: "ليالي رمضان",
    image: "https://public.readdy.ai/ai/img_res/4324de71114b4b1661233de3ceb1fcb3.jpg",
    badge: "جديد",
    year: "2025",
    category: "series",
    description: "أجواء رمضانية دافئة وقصص عائلية تلامس الوجدان وتناقش قضايا مجتمعية هامة."
  },
  {
    name: "باب الحارة",
    image: "https://public.readdy.ai/ai/img_res/c5429de6abcb493d792b12f46f9dde18.jpg",
    badge: "تاريخي",
    year: "2025",
    category: "series",
    description: "عودة حارة الضبع الشهيرة بصراعاتها وقيمها وأحداثها المثيرة المشوقة."
  },
  {
    name: "حكايات الشهر الكريم",
    image: "https://public.readdy.ai/ai/img_res/6fb0938f1344ec53bd6d4d0edcb56e30.jpg",
    badge: "ديني",
    year: "2025",
    category: "series",
    description: "سلسلة وثائقية درامية تسرد أجمل القصص والعبر التاريخية بأسلوب مشوق."
  },
  {
    name: "كوميديا رمضان",
    image: "https://public.readdy.ai/ai/img_res/c13bfb8184a092da7321de3c6d25f7b0.jpg",
    badge: "كوميدي",
    year: "2025",
    category: "series",
    description: "مواقف كوميدية مضحكة ومفارقات غريبة تجمع نخبة من ألمع نجوم الكوميديا."
  },
  {
    name: "صراع القلوب",
    image: "https://public.readdy.ai/ai/img_res/6252ce98706bd3dfed09d126e23a985b.jpg",
    badge: "دراما",
    year: "2025",
    category: "series",
    description: "بين مشاعر الحب والانتقام، تتشابك مصائر الأبطال في دراما رمضانية مكثفة."
  }
];

const gulfShows = [
  {
    name: "عطر الماضي",
    image: "https://public.readdy.ai/ai/img_res/4fc0adc50dbb65c00dfc16e8f6273636.jpg",
    badge: "دراما خليجية",
    year: "2025",
    category: "series",
    description: "مسلسل خليجي اجتماعي يعالج تحديات الحداثة والأصالة في المجتمع المعاصر."
  },
  {
    name: "بنات الرياض",
    image: "https://public.readdy.ai/ai/img_res/39548a288cce2cab60f0599287a16a11.jpg",
    badge: "اجتماعي",
    year: "2025",
    category: "series",
    description: "رؤية عصرية ليوميات فتيات طموحات يسعين لتحقيق أحلامهن المهنية والشخصية."
  },
  {
    name: "بيت العائلة",
    image: "https://public.readdy.ai/ai/img_res/e9b52bc272b40dcee7e0554e1978d276.jpg",
    badge: "عائلي",
    year: "2024",
    category: "series",
    description: "الترابط الأسري والمواقف اليومية في بيت الجد الكبير الذي يجمع شمل الأسرة."
  },
  {
    name: "صراع الأعمال",
    image: "https://public.readdy.ai/ai/img_res/83593e978829b0669177ce362316f9fc.jpg",
    badge: "دراما",
    year: "2025",
    category: "series",
    description: "منافسات شرسة في عالم العقارات والتجارة الخليجية وأسرار مكاتب المدراء."
  },
  {
    name: "شباب البومب",
    image: "https://public.readdy.ai/ai/img_res/9b91ee04c2e0de1c22e8d45f5c4194f7.jpg",
    badge: "كوميدي",
    year: "2025",
    category: "series",
    description: "مغامرات ومفارقات شبابية كوميدية ساخرة تسلط الضوء على واقع الشباب الخليجي."
  }
];

const bollywoodMovies = [
  {
    name: "حب لا ينتهي",
    image: "https://public.readdy.ai/ai/img_res/0d180c5d98655cda8df9930cb17e323a.jpg",
    rating: "8.9",
    badge: "رومانسي",
    category: "movies",
    description: "رومانسية هندية عذبة تمزج الموسيقى والاستعراضات بلقطات عاطفية مؤثرة للغاية."
  },
  {
    name: "المحارب",
    image: "https://public.readdy.ai/ai/img_res/7ce78eab6867353bbb20d0b633be6b62.jpg",
    rating: "9.2",
    badge: "أكشن",
    category: "movies",
    description: "فيلم حركة وأكشن هندي من الطراز الرفيع، صراع مستميت لنصرة الحق ودحر الشر."
  },
  {
    name: "العائلة الكبيرة",
    image: "https://public.readdy.ai/ai/img_res/25d050232fe14c81d7880ec94a060968.jpg",
    rating: "8.7",
    badge: "دراما",
    category: "movies",
    description: "أحداث اجتماعية مؤثرة تدور حول الحفاظ على تقاليد العائلة والترابط الأسري."
  },
  {
    name: "3 إيديوتس",
    image: "https://public.readdy.ai/ai/img_res/2a17c11ae39e10a38b77582a4706613c.jpg",
    rating: "8.5",
    badge: "كوميدي",
    category: "movies",
    description: "الرحلة الأيقونية لثلاثة أصدقاء في كلية الهندسة وتحديهم لنظام التعليم التقليدي."
  },
  {
    name: "بادماوات",
    image: "https://public.readdy.ai/ai/img_res/7920499c8bd391165a19a5f9d45f8851.jpg",
    rating: "9.0",
    badge: "تاريخي",
    category: "movies",
    description: "ملحمة بصرية مذهلة تحكي قصة شجاعة وتضحية الملكة بادمافاتي وحرب الممالك."
  }
];

const liveChannelsCurated = [
  {
    name: "قناة الأخبار",
    image: "https://public.readdy.ai/ai/img_res/3180238ec265ea9c799bf5a806c35465.jpg",
    description: "أحدث الأخبار العربية والعالمية على مدار الساعة",
    category: "live"
  },
  {
    name: "قناة الرياضة",
    image: "https://public.readdy.ai/ai/img_res/41bd0677f535a03dfc769641f8be563c.jpg",
    description: "تغطية حية لأهم المباريات والأحداث الرياضية",
    category: "live"
  },
  {
    name: "قناة الطبخ",
    image: "https://public.readdy.ai/ai/img_res/832e8ae13792125ba149cff45ae74bd7.jpg",
    description: "وصفات شهية وأطباق متنوعة مع أشهر الطهاة",
    category: "live"
  },
  {
    name: "قناة الإيمان",
    image: "https://public.readdy.ai/ai/img_res/6ae2b1fab57ddc0a2fcc089d6e0f6de6.jpg",
    description: "برامج دينية وتلاوات قرآنية على مدار اليوم",
    category: "live"
  }
];

const ramadanRecipes = [
  {
    name: "حلويات رمضانية تقليدية",
    image: "https://public.readdy.ai/ai/img_res/12ae29b4f56bcc6a0531ff83b04fad39.jpg",
    description: "طريقة تحضير أشهى الحلويات الرمضانية كالقطايف والكنافة بطرق سهلة وبسيطة.",
    duration: "30 دقيقة"
  },
  {
    name: "أطباق رئيسية للإفطار",
    image: "https://public.readdy.ai/ai/img_res/cca9a31307943781a88be5d95b56a6de.jpg",
    description: "وصفات ممتازة لأشهى الكبسات، والمشويات، والشوربات الرمضانية الغنية بمذاقها اللذيذ.",
    duration: "45 دقيقة"
  },
  {
    name: "مشروبات رمضانية منعشة",
    image: "https://public.readdy.ai/ai/img_res/ecf640ba243601ad0bf86b1a4e8b5bdc.jpg",
    description: "طرق منزلية لتحضير التمر هندي، قمر الدين، والجلاب لتعويض السوائل والانتعاش.",
    duration: "15 دقيقة"
  }
];


export default function UserHome({ onAdminLogin, onNavigate }: { onAdminLogin: () => void, onNavigate: (id: string) => void }) {
  const [dbCategories, setDbCategories] = useState<any[]>([]);

  useEffect(() => {
    const categoriesRef = ref(db, 'categories');
    const unsubscribe = onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([k, v]) => ({ key: k, ...v as any }));
        setDbCategories(list);
      } else {
        setDbCategories([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const categories = useMemo(() => {
    if (dbCategories.length > 0) {
      return dbCategories.map(c => ({
        id: c.key,
        key: c.key,
        name: c.name,
        iconName: c.icon || 'Tv',
        type: c.type || 'series'
      }));
    }
    return [
      { id: 'live', key: 'live', name: 'البث المباشر', iconName: 'MonitorPlay', type: 'live' },
      { id: 'series', key: 'series', name: 'المسلسلات', iconName: 'Tv', type: 'series' },
      { id: 'movies', key: 'movies', name: 'الأفلام', iconName: 'Film', type: 'movies' },
      { id: 'programs', key: 'programs', name: 'البرامج', iconName: 'Tv', type: 'others' },
      { id: 'anime', key: 'anime', name: 'الأنمي', iconName: 'Zap', type: 'others' },
      { id: 'wrestling', key: 'wrestling', name: 'المصارعة', iconName: 'Sword', type: 'others' },
    ];
  }, [dbCategories]);

  const handleCategoryClick = (cat: any) => {
    if (cat.type === 'others') {
      onNavigate(cat.key);
    } else if (cat.type === 'live' || cat.type === 'series' || cat.type === 'movies') {
      onNavigate(cat.type + ':' + cat.key);
    } else {
      onNavigate(cat.key);
    }
  };

  const [sliderIndex, setSliderIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [dynamicSlides, setDynamicSlides] = useState<any[]>([]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Search state variables
  const [searchItems, setSearchItems] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchTab, setActiveSearchTab] = useState('all');

  // Player modal states for search results
  const [activePlayItem, setActivePlayItem] = useState<any | null>(null);
  const [currentStreamUrl, setCurrentStreamUrl] = useState<string>('');
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<any | null>(null);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [activeEpisode, setActiveEpisode] = useState<any | null>(null);

  const [homeConfig, setHomeConfig] = useState<any>({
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

  useEffect(() => {
    const configRef = ref(db, 'home_config');
    const unsubscribe = onValue(configRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        setHomeConfig(val);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('almalaki_user');
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Real-time notifications state & tracking refs
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotificationTrayOpen, setIsNotificationTrayOpen] = useState(false);
  const [notificationHistory, setNotificationHistory] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('almalaki_notifications_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const loadedKeysRef = useRef<Record<string, Set<string>>>({
    movies: new Set(),
    series: new Set(),
    live: new Set(),
    programs: new Set(),
    anime: new Set(),
    wrestling: new Set(),
    recipes: new Set()
  });

  const isFirstLoadRef = useRef<Record<string, boolean>>({
    movies: true,
    series: true,
    live: true,
    programs: true,
    anime: true,
    wrestling: true,
    recipes: true
  });

  const triggerNotification = (item: any) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newNotif = { id, item, timestamp: Date.now() };
    
    // Add to toast notifications
    setNotifications((prev) => [newNotif, ...prev].slice(0, 4));

    // Append to notifications tray history
    setNotificationHistory((prev) => {
      const updated = [newNotif, ...prev].slice(0, 30);
      localStorage.setItem('almalaki_notifications_history', JSON.stringify(updated));
      return updated;
    });

    // High quality audio tone
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12); // A5
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      // Ignore audio block/unsupported
    }

    // Auto dismiss
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 6500);
  };

  // Fetch all media items across categories to enable unified real-time search & notifications
  useEffect(() => {
    const refs = [
      { path: 'movies', type: 'movies' },
      { path: 'series', type: 'series' },
      { path: 'channels', type: 'live' },
      { path: 'programs', type: 'programs' },
      { path: 'anime', type: 'anime' },
      { path: 'wrestling', type: 'wrestling' },
      { path: 'recipes', type: 'recipes' }
    ];

    const unsubscribes = refs.map(({ path, type }) => {
      const dataRef = ref(db, path);
      return onValue(dataRef, (snapshot) => {
        const data = snapshot.val();
        if (!data) return;

        const currentKeys = new Set<string>();
        const snapshotItems: any[] = [];

        if (type === 'live') {
          // channels is structured as: { subCategory: { itemKey: itemData } }
          Object.entries(data).forEach(([subCat, channelsList]: [string, any]) => {
            if (channelsList && typeof channelsList === 'object') {
              Object.entries(channelsList).forEach(([key, value]: [string, any]) => {
                currentKeys.add(key);
                snapshotItems.push({
                  key,
                  name: value.name || '',
                  image: value.image || '',
                  description: value.description || '',
                  category: 'live',
                  subCategory: subCat,
                  high: value.high,
                  medium: value.medium,
                  low: value.low,
                  mobile: value.mobile,
                  link: value.link,
                });
              });
            }
          });
        } else {
          // Direct collections like movies/series: { itemKey: itemData }
          Object.entries(data).forEach(([key, value]: [string, any]) => {
            currentKeys.add(key);
            snapshotItems.push({
              key,
              name: value.name || '',
              image: value.image || '',
              description: value.description || '',
              category: type,
              subCategory: value.category || '',
              high: value.high,
              medium: value.medium,
              low: value.low,
              mobile: value.mobile,
              link: value.link,
              year: value.year,
              dlHigh: value.dlHigh,
              dlMedium: value.dlMedium,
              dlLow: value.dlLow,
              dlMobile: value.dlMobile,
              seasons: value.seasons
            });
          });
        }

        // Notification detection logic
        const isFirstLoad = isFirstLoadRef.current[type];
        const previousKeys = loadedKeysRef.current[type];

        if (!isFirstLoad && previousKeys && previousKeys.size > 0) {
          // Identify newly added channels or media items
          const addedItems = snapshotItems.filter(item => !previousKeys.has(item.key));
          addedItems.forEach(item => {
            triggerNotification(item);
          });
        }

        // Keep refs updated for next changes
        loadedKeysRef.current[type] = currentKeys;
        if (isFirstLoad) {
          isFirstLoadRef.current[type] = false;
        }

        setSearchItems((prev) => {
          // Filter out existing items of this type first to avoid duplicate keys on real-time update
          const filtered = prev.filter(item => item.category !== type);
          return [...filtered, ...snapshotItems];
        });
      }, (error) => {
        console.error(`Error loading search data for ${path}:`, error);
      });
    });

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
  }, []);

  // Fetch episodes for the selected season of searched series
  useEffect(() => {
    if (activePlayItem?.category === 'series' && selectedSeason) {
      const episodesRef = ref(db, `series/${activePlayItem.key}/seasons/${selectedSeason.key}/episodes`);
      const unsubscribe = onValue(episodesRef, (snapshot) => {
        const data = snapshot.val();
        const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
        setEpisodes(list);
        if (list.length > 0) {
          const firstEp = list[0];
          setActiveEpisode(firstEp);
          const defaultUrl = firstEp.high || firstEp.medium || firstEp.low || firstEp.mobile || '';
          setCurrentStreamUrl(defaultUrl);
        } else {
          setEpisodes([]);
          setActiveEpisode(null);
          setCurrentStreamUrl('');
        }
      });
      return () => unsubscribe();
    }
  }, [activePlayItem, selectedSeason]);

  const startPlayingItem = (item: any) => {
    setActivePlayItem(item);
    if (item.category === 'series') {
      const seasonsRef = ref(db, `series/${item.key}/seasons`);
      onValue(seasonsRef, (snapshot) => {
        const data = snapshot.val();
        const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
        setSeasons(list);
        if (list.length > 0) {
          setSelectedSeason(list[0]);
        } else {
          setSelectedSeason(null);
          const defaultUrl = item.high || item.medium || item.low || item.mobile || item.link || '';
          setCurrentStreamUrl(defaultUrl);
          setActiveEpisode(null);
        }
      });
    } else {
      const defaultUrl = item.high || item.medium || item.low || item.mobile || item.link || '';
      setCurrentStreamUrl(defaultUrl);
    }
  };

  const closePlayer = () => {
    setActivePlayItem(null);
    setCurrentStreamUrl('');
    setSeasons([]);
    setSelectedSeason(null);
    setEpisodes([]);
    setActiveEpisode(null);
  };

  const playEpisode = (ep: any) => {
    setActiveEpisode(ep);
    const defaultUrl = ep.high || ep.medium || ep.low || ep.mobile || '';
    setCurrentStreamUrl(defaultUrl);
  };

  // Filter logic
  const filteredItems = searchQuery.trim() === ''
    ? []
    : searchItems.filter(item => 
        (item.name || '').toLowerCase().includes((searchQuery || '').toLowerCase()) ||
        (item.description && (item.description || '').toLowerCase().includes((searchQuery || '').toLowerCase()))
      );

  const getDisplaySearchItems = () => {
    if (activeSearchTab === 'all') return filteredItems;
    if (activeSearchTab === 'live') return filteredItems.filter(item => item.category === 'live');
    if (activeSearchTab === 'movies') return filteredItems.filter(item => item.category === 'movies');
    if (activeSearchTab === 'series') return filteredItems.filter(item => item.category === 'series');
    return filteredItems.filter(item => ['programs', 'anime', 'wrestling'].includes(item.category));
  };

  const getCategoryBadgeLabel = (cat: string) => {
    switch (cat) {
      case 'live': return 'مباشر 🔴';
      case 'movies': return 'فيلم 🍿';
      case 'series': return 'مسلسل 🎬';
      case 'programs': return 'برنامج 📺';
      case 'anime': return 'أنمي ⚡';
      case 'wrestling': return 'مصارعة 💪';
      default: return cat;
    }
  };

  const defaultSlides = [
    {
      title: 'البث المباشر للقنوات الرياضية والترفيهية',
      description: 'شاهد جميع مباريات اليوم وقنوات beIN و SSC والعديد من القنوات الرياضية والعالمية بأعلى جودة وبدون أي تقطيع.',
      image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200&auto=format&fit=crop',
      badge: 'مباشر 🔴',
      category: 'live',
      tag: 'دقة FHD'
    },
    {
      title: 'عالم المسلسلات العربية والتركية الحصرية',
      description: 'استمتع بمشاهدة أحدث المسلسلات اليمنية، المصرية، التركية، والهندية مترجمة ومدبلجة بجودة فائقة وبشكل متواصل.',
      image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?q=80&w=1200&auto=format&fit=crop',
      badge: 'جديد 🆕',
      category: 'series',
      tag: 'حلقات كاملة'
    },
    {
      title: 'أقوى الأفلام السينمائية العالمية والعربية',
      description: 'أفضل الأفلام الأجنبية المترجمة، التركية، الهندية، والعربية الحديثة. تجربة سينمائية مميزة في منزلك مجاناً.',
      image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop',
      badge: 'حصري ⭐',
      category: 'movies',
      tag: 'ترجمة احترافية'
    },
  ];

  useEffect(() => {
    const sliderRef = ref(db, 'slider');
    const unsubscribe = onValue(sliderRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([key, value]) => ({ key, ...value as any }));
        setDynamicSlides(list);
      } else {
        setDynamicSlides([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const slides = dynamicSlides.length > 0 ? dynamicSlides : defaultSlides;

  // 1. Live channels & News
  const dynamicLiveChannels = useMemo(() => {
    const channels = searchItems.filter(item => item.category === 'live');
    const cat = homeConfig.liveCat || 'all';
    const filtered = cat === 'all' ? channels : channels.filter(item => item.subCategory === cat);
    return filtered.slice(0, homeConfig.liveCount || 4);
  }, [searchItems, homeConfig]);

  const displayLiveChannels = dynamicLiveChannels.length > 0 ? dynamicLiveChannels : liveChannelsCurated;

  // 2. Featured Series
  const dynamicFeaturedShows = useMemo(() => {
    const series = searchItems.filter(item => item.category === 'series');
    return series.slice(0, homeConfig.featuredCount || 5);
  }, [searchItems, homeConfig]);

  const displayFeaturedShows = dynamicFeaturedShows.length > 0 ? dynamicFeaturedShows : featuredShows;

  // 3. Popular Series / Movies
  const dynamicPopularShows = useMemo(() => {
    const allMedia = searchItems.filter(item => item.category === 'series' || item.category === 'movies');
    return allMedia.slice(0, homeConfig.popularCount || 5);
  }, [searchItems, homeConfig]);

  const displayPopularShows = dynamicPopularShows.length > 0 ? dynamicPopularShows : popularShows;

  // 4. Ramadan Series
  const dynamicRamadanShows = useMemo(() => {
    let series = searchItems.filter(item => item.category === 'series' && item.subCategory === 'ramadan');
    const type = homeConfig.ramadanType || 'all';
    if (type === 'arabic') {
      series = series.filter(item => item.ramadanType === 'arabic');
    } else if (type === 'other') {
      series = series.filter(item => item.ramadanType === 'other');
    }
    return series.slice(0, homeConfig.ramadanCount || 5);
  }, [searchItems, homeConfig]);

  const displayRamadanShows = dynamicRamadanShows.length > 0 ? dynamicRamadanShows : ramadanShows;

  // 5. Gulf Series
  const dynamicGulfShows = useMemo(() => {
    const series = searchItems.filter(item => item.category === 'series' && item.subCategory === 'gulf');
    return series.slice(0, homeConfig.gulfCount || 5);
  }, [searchItems, homeConfig]);

  const displayGulfShows = dynamicGulfShows.length > 0 ? dynamicGulfShows : gulfShows;

  // 6. Turkish Series
  const dynamicTurkishShows = useMemo(() => {
    const series = searchItems.filter(item => item.category === 'series' && item.subCategory === 'turkish');
    return series.slice(0, homeConfig.turkishCount || 5);
  }, [searchItems, homeConfig]);

  const defaultTurkishShows = [
    {
      name: "المؤسس عثمان",
      image: "https://public.readdy.ai/ai/img_res/6765792da0d7ce2fbc0430dd8a901ff2.jpg",
      badge: "تاريخي",
      year: "2025",
      category: "series",
      subCategory: "turkish",
      description: "الموسم الجديد من الملحمة التاريخية لتأسيس الدولة العثمانية والفتوحات الكبرى."
    },
    {
      name: "طائر الرفراف",
      image: "https://public.readdy.ai/ai/img_res/15ca4f107bdbe1fbc21de45fa9719eb2.jpg",
      badge: "دراما",
      year: "2025",
      category: "series",
      subCategory: "turkish",
      description: "قصة حب وصراعات عائلية مثيرة ومفاجآت غير متوقعة في إسطنبول."
    }
  ];

  const displayTurkishShows = dynamicTurkishShows.length > 0 ? dynamicTurkishShows : defaultTurkishShows;

  // 7. Bollywood Movies
  const dynamicBollywoodMovies = useMemo(() => {
    const movies = searchItems.filter(item => item.category === 'movies' && item.subCategory === 'indian');
    return movies.slice(0, homeConfig.bollywoodCount || 5);
  }, [searchItems, homeConfig]);

  const displayBollywoodMovies = dynamicBollywoodMovies.length > 0 ? dynamicBollywoodMovies : bollywoodMovies;

  // 8. Cooking Recipes
  const dynamicRecipes = useMemo(() => {
    const items = searchItems.filter(item => item.category === 'recipes');
    return items.slice(0, homeConfig.recipesCount || 3);
  }, [searchItems, homeConfig]);

  const displayRecipes = dynamicRecipes.length > 0 ? dynamicRecipes : ramadanRecipes;

  useEffect(() => {
    if (isHovered || slides.length === 0) return;
    const interval = setInterval(() => {
      setSliderIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isHovered, slides.length]);

  const handleNext = () => {
    if (slides.length === 0) return;
    setSliderIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    if (slides.length === 0) return;
    setSliderIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleCardClick = (cardItem: any) => {
    // Try to find a matching item in the database
    const found = searchItems.find(
      (dbItem) => (dbItem.name || '').trim().toLowerCase() === (cardItem.name || '').trim().toLowerCase()
    );
    if (found) {
      startPlayingItem(found);
    } else {
      // Play with fallback information
      const fallbackItem = {
        key: 'fallback-' + Math.random().toString(36).substring(2, 9),
        name: cardItem.name,
        image: cardItem.image,
        description: cardItem.description || `شاهد الآن ${cardItem.name} بجودة عالية وبدون تقطيع على الملكي نت.`,
        category: cardItem.category || 'series',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        medium: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        year: cardItem.year || '2025'
      };
      startPlayingItem(fallbackItem);
    }
  };

  const handleGenreClick = (genre: string) => {
    setSearchQuery(genre);
    setActiveSearchTab('all');
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-[#FF5733] selection:text-white pb-36">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 py-3 px-4 xs:px-6 bg-gray-950/85 backdrop-blur-md flex justify-between items-center border-b border-white/5 z-50 transition-colors duration-300">
        <div className="flex items-center gap-2 xs:gap-3">
          <div className="font-pacifico text-2xl sm:text-3xl text-[#FF5733] font-black tracking-wide hover:scale-105 transition-transform duration-300 select-none">
            الملكي نت
          </div>
        </div>

        <div className="flex items-center gap-1.5 xs:gap-2.5">
          {/* Notifications Bell History Button */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationTrayOpen(!isNotificationTrayOpen)}
              className="p-2 bg-slate-900 hover:bg-slate-800 text-gray-300 hover:text-white border border-white/5 hover:border-[#FF5733]/20 rounded-full sm:rounded-xl h-9 w-9 sm:h-10 sm:w-auto sm:px-3 sm:py-2 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer text-xs font-bold"
              title="التنبيهات والتحديثات"
            >
              <Bell className="w-4 h-4 text-[#FF5733]" />
              <span className="hidden sm:inline">التنبيهات</span>
              {notificationHistory.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#FF5733] rounded-full border-2 border-gray-950" />
              )}
            </button>

            {/* Notification Tray Modal/Dropdown */}
            <AnimatePresence>
              {isNotificationTrayOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="fixed xs:absolute top-16 xs:top-auto left-4 right-4 xs:left-auto xs:-left-36 sm:left-auto sm:right-0 mt-3 w-auto xs:w-80 sm:w-[400px] max-h-[420px] overflow-y-auto bg-slate-950/98 border border-[#FF5733]/25 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl z-[100] p-4 scrollbar-thin scrollbar-thumb-gray-800"
                  dir="rtl"
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-2.5">
                    <span className="font-extrabold text-xs xs:text-sm text-gray-200">أحدث الإضافات والتحديثات</span>
                    <button 
                      onClick={() => {
                        setNotificationHistory([]);
                        localStorage.removeItem('almalaki_notifications_history');
                      }}
                      className="text-[10px] xs:text-xs text-gray-500 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      مسح السجل
                    </button>
                  </div>

                  {notificationHistory.length === 0 ? (
                    <div className="py-8 text-center text-gray-500 text-[11px] xs:text-xs">
                      لا توجد تحديثات جديدة حالياً.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {notificationHistory.map((notif) => {
                        const { item, id, timestamp } = notif;
                        const displayTitle = getCategoryBadgeLabel(item.category);
                        const imgUrl = item.category === 'live' ? getChannelImage(item.name, item.image || '') : item.image;
                        const dateStr = new Date(timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });

                        return (
                           <div 
                            key={id}
                            onClick={() => {
                              startPlayingItem(item);
                              setIsNotificationTrayOpen(false);
                            }}
                            className="p-2 bg-white/[0.01] hover:bg-white/[0.04] rounded-xl border border-white/5 transition-all duration-200 cursor-pointer flex gap-2.5 items-center group/item text-right"
                          >
                            <div className="w-8 h-8 bg-gray-950 border border-white/10 rounded-lg overflow-hidden flex items-center justify-center p-0.5 shrink-0">
                              {imgUrl ? (
                                <img src={imgUrl} alt={item.name} className="w-full h-full object-cover rounded-md" referrerPolicy="no-referrer" />
                              ) : (
                                <Tv className="w-4 h-4 text-blue-500" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-center mb-0.5">
                                <span className="text-[8px] font-extrabold text-blue-400">
                                  {displayTitle}
                                </span>
                                <span className="text-[8px] text-gray-500">
                                  {dateStr}
                                </span>
                              </div>
                              <h5 className="font-bold text-[11px] text-white truncate group-hover/item:text-blue-400 transition-colors">
                                {item.name}
                              </h5>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Trigger Button */}
          {user && (
            <button
              onClick={() => setIsProfileOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-gray-300 hover:text-white border border-white/5 hover:border-blue-500/20 p-2 sm:px-3 sm:py-2 rounded-full sm:rounded-xl transition-all duration-300 flex items-center justify-center gap-2 h-9 w-9 sm:h-10 sm:w-auto text-xs font-bold"
              title="الملف الشخصي"
            >
              <div className="w-5 h-5 bg-blue-600/10 rounded-full flex items-center justify-center text-blue-400 shrink-0">
                <User className="w-3 h-3" />
              </div>
              <span className="hidden sm:inline truncate max-w-[100px]">{user.username}</span>
            </button>
          )}

          {/* Logout Button */}
          <button 
            onClick={onAdminLogin} 
            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 p-2 sm:px-4 sm:py-2 rounded-full sm:rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 h-9 w-9 sm:h-10 sm:w-auto cursor-pointer text-xs font-bold"
            title="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">تسجيل الخروج</span>
          </button>
        </div>
      </header>

      <main className="pt-20 xs:pt-24 sm:pt-28 px-3 xs:px-4 max-w-7xl mx-auto">
        
        {/* Real-time Search Bar Section */}
        <div className="relative max-w-2xl mx-auto mb-6 sm:mb-10 z-30">
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4 xs:w-5 h-5 text-[#FF5733]" />
          </div>
          <input
            type="text"
            placeholder="🔍 ابحث عن القنوات، الأفلام، المسلسلات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 xs:pr-12 pl-10 xs:pl-12 py-2.5 xs:py-3.5 bg-slate-900/90 hover:bg-slate-900 border border-white/5 focus:border-[#FF5733] rounded-xl xs:rounded-2xl text-white text-xs xs:text-sm outline-none transition-all placeholder-gray-500 shadow-xl text-right backdrop-blur-md focus:shadow-[#FF5733]/5 focus:ring-1 focus:ring-[#FF5733]/20"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveSearchTab('all');
              }}
              className="absolute inset-y-0 left-4 flex items-center text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {searchQuery.trim() !== '' ? (
          /* REAL-TIME FILTERED SEARCH RESULTS */
          <div className="mb-12 animate-fade-in" dir="rtl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 border-b border-white/5 pb-4">
              <div className="flex items-center gap-2 xs:gap-3">
                <div className="h-6 xs:h-8 w-1 bg-blue-500 rounded-full animate-pulse" />
                <h2 className="text-sm xs:text-base sm:text-lg md:text-xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">
                  نتائج البحث عن: <span className="text-blue-400">"{searchQuery}"</span>
                </h2>
              </div>
              <span className="text-[10px] xs:text-xs bg-blue-500/10 text-blue-300 border border-blue-500/10 px-2.5 py-1 rounded-lg font-black shrink-0 self-start sm:self-center">
                تم العثور على {getDisplaySearchItems().length} عنصر
              </span>
            </div>

            {/* Category filtering sub-tabs */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
              {[
                { id: 'all', name: '✨ الكل' },
                { id: 'live', name: '🔴 مباشر' },
                { id: 'movies', name: '🍿 أفلام' },
                { id: 'series', name: '🎬 مسلسلات' },
                { id: 'others', name: '📺 برامج وأخرى' }
              ].map((tab) => {
                const isActive = activeSearchTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSearchTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg font-extrabold text-[11px] xs:text-xs whitespace-nowrap transition-all duration-300 cursor-pointer border ${
                      isActive 
                        ? 'bg-blue-600 text-white border-blue-500 shadow-md scale-105' 
                        : 'bg-gray-900 text-gray-400 border-white/5 hover:text-white'
                    }`}
                  >
                    {tab.name}
                  </button>
                );
              })}
            </div>

            {/* Filtered Grid */}
            {getDisplaySearchItems().length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-gray-900/40 rounded-2xl border border-white/5 p-6 text-center">
                <AlertCircle className="w-10 h-10 text-gray-500 mb-3 animate-bounce" />
                <h3 className="text-base font-bold text-gray-300 mb-1">لا توجد نتائج مطابقة</h3>
                <p className="text-gray-500 text-[11px] max-w-sm">يرجى التحقق من الاسم أو تجربة كلمة أخرى.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 xs:gap-4">
                {getDisplaySearchItems().map((item, index) => (
                  <motion.div
                    key={item.category + '-' + item.key}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.03 }}
                    onClick={() => startPlayingItem(item)}
                    className="group bg-gray-900/40 hover:bg-gray-900 rounded-2xl p-2 border border-white/5 hover:border-blue-500/20 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between select-none"
                  >
                    <div className="relative overflow-hidden rounded-xl mb-2.5 shadow-md aspect-video bg-gray-950 flex items-center justify-center">
                      {item.category === 'live' || item.image ? (
                        <img 
                          src={item.category === 'live' ? getChannelImage(item.name, item.image || '') : item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <MonitorPlay className="w-8 h-8 text-gray-800" />
                      )}
                      
                      {/* Play badge on hover */}
                      <div className="absolute inset-0 bg-blue-600/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
                        <div className="p-2.5 bg-blue-600 text-white rounded-full shadow-md scale-75 group-hover:scale-100 transition-all duration-300">
                          <Play className="w-4 h-4 fill-current" />
                        </div>
                      </div>

                      {/* Tag Overlay */}
                      <span className={`absolute top-1.5 right-1.5 text-[8px] xs:text-[9px] font-black px-1.5 py-0.5 rounded flex items-center gap-1 shadow-md ${
                        item.category === 'live' ? 'bg-red-600 text-white' :
                        item.category === 'movies' ? 'bg-amber-600 text-white' :
                        item.category === 'series' ? 'bg-indigo-600 text-white' : 'bg-blue-600 text-white'
                      }`}>
                        {item.category === 'live' && <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />}
                        {getCategoryBadgeLabel(item.category)}
                      </span>
                    </div>

                    <div className="px-1 text-center sm:text-right">
                      <h3 className="font-extrabold text-xs text-gray-200 group-hover:text-blue-400 line-clamp-1 transition-colors duration-300">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-[10px] text-gray-500 line-clamp-1 mt-0.5 font-medium leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* STANDARD DASHBOARD VIEW */
          <>
            {/* Interactive Slider */}
            <div 
              className="relative h-[28vh] xs:h-[35vh] sm:h-[45vh] md:h-[55vh] lg:h-[62vh] rounded-2xl sm:rounded-[32px] overflow-hidden mb-6 sm:mb-12 shadow-2xl border border-blue-500/10 group"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={sliderIndex}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 w-full h-full"
                >
                  <img 
                    src={slides[sliderIndex]?.image || undefined} 
                    alt={slides[sliderIndex]?.title} 
                    className="w-full h-full object-cover select-none" 
                  />
                  {/* Overlay styling for superb readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/50 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-950/70 via-transparent to-transparent hidden md:block" />
                  
                  {/* Content info on top of slide */}
                  <div className="absolute bottom-0 right-0 left-0 p-4 xs:p-6 sm:p-8 md:p-12 flex flex-col items-start gap-1.5 xs:gap-3 md:gap-4 text-right">
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="bg-[#FF5733] text-white font-extrabold px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-md sm:rounded-full text-[9px] xs:text-[10px] sm:text-xs md:text-sm shadow-md">
                        {slides[sliderIndex].badge}
                      </span>
                      <span className="bg-gray-800/90 text-[#FF5733] font-extrabold px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-md sm:rounded-full text-[9px] xs:text-[10px] sm:text-xs md:text-sm border border-[#FF5733]/10">
                        {slides[sliderIndex].tag}
                      </span>
                    </div>

                    <h2 className="text-sm xs:text-base sm:text-2xl md:text-4xl lg:text-5xl font-black leading-snug max-w-3xl drop-shadow-lg bg-gradient-to-l from-white via-white to-gray-200 bg-clip-text text-transparent">
                      {slides[sliderIndex].title}
                    </h2>

                    <p className="text-gray-300 text-[10px] xs:text-xs sm:text-sm md:text-base max-w-2xl line-clamp-1 xs:line-clamp-2 md:line-clamp-none drop-shadow-md">
                      {slides[sliderIndex].description}
                    </p>

                    <div className="flex gap-2 sm:gap-4 mt-1 xs:mt-2">
                      <button 
                        onClick={() => onNavigate(slides[sliderIndex].category)}
                        className="flex items-center gap-1.5 bg-[#FF5733] hover:bg-[#FF5733]/80 text-white font-black px-3.5 py-2 sm:px-6 sm:py-3 rounded-lg xs:rounded-xl sm:rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-md text-[10px] xs:text-xs sm:text-sm md:text-base cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 sm:w-5 sm:h-5 fill-current" />
                        <span>شاهــــد الآن</span>
                      </button>
                      <button 
                        onClick={() => onNavigate(slides[sliderIndex].category)}
                        className="flex items-center gap-1.5 bg-gray-900/85 hover:bg-gray-800/95 text-gray-300 font-black px-3.5 py-2 sm:px-6 sm:py-3 rounded-lg xs:rounded-xl sm:rounded-2xl border border-white/10 transition-all duration-300 hover:scale-105 text-[10px] xs:text-xs sm:text-sm md:text-base cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#FF5733]" />
                        <span>المزيد</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Left Arrow Button (Desktop Only) */}
              <button 
                onClick={handlePrev}
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-white/10 hover:bg-[#FF5733] hover:border-[#FF5733] text-white transition-all duration-300 opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 cursor-pointer z-20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Right Arrow Button (Desktop Only) */}
              <button 
                onClick={handleNext}
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-2xl bg-gray-900/60 backdrop-blur-md border border-white/10 hover:bg-[#FF5733] hover:border-[#FF5733] text-white transition-all duration-300 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 cursor-pointer z-20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Indicators Dots */}
              <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2 z-20">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSliderIndex(i)}
                    className={`h-1.5 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer ${i === sliderIndex ? 'w-5 sm:w-8 bg-[#FF5733]' : 'w-1.5 sm:w-2.5 bg-gray-600/60 hover:bg-gray-400'}`}
                  />
                ))}
              </div>
            </div>

            {/* Categories Grid */}
            <div className="flex items-center gap-2 xs:gap-3 mb-4 sm:mb-8" dir="rtl">
              <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full" />
              <h2 className="text-base xs:text-lg sm:text-2xl md:text-3xl font-black text-transparent bg-gradient-to-l from-white to-gray-400 bg-clip-text">الأقسام الرئيسية الترفيهية</h2>
            </div>
            <div className="grid grid-cols-2 xs:grid-cols-3 lg:grid-cols-6 gap-2.5 xs:gap-4 sm:gap-6" dir="rtl">
              {categories.map((cat, index) => (
                <motion.div 
                  key={cat.key || cat.id} 
                  onClick={() => handleCategoryClick(cat)}
                  whileHover={{ scale: 1.03, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.04 }}
                  className="bg-gradient-to-br from-gray-900 to-gray-950 p-3.5 xs:p-4 sm:p-6 rounded-2xl sm:rounded-3xl flex flex-col items-center gap-2.5 xs:gap-4 border border-white/5 hover:border-[#FF5733]/30 hover:shadow-xl hover:shadow-[#FF5733]/5 transition-all cursor-pointer text-center relative overflow-hidden group select-none"
                >
                  {/* Decorative radial overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FF5733]/0 via-[#FF5733]/0 to-[#FF5733]/5 group-hover:to-[#FF5733]/10 transition-all duration-300" />
                  <div className="p-2.5 xs:p-3 sm:p-4 bg-gray-800/50 rounded-xl sm:rounded-2xl border border-white/5 text-[#FF5733] group-hover:text-white group-hover:bg-[#FF5733]/80 group-hover:border-[#FF5733]/20 transition-all duration-300 shrink-0">
                    {getCategoryIcon(cat.iconName)}
                  </div>
                  <span className="font-extrabold text-xs xs:text-sm sm:text-base md:text-lg text-gray-200 group-hover:text-[#FF5733] transition-colors duration-300">{cat.name}</span>
                </motion.div>
              ))}
            </div>

            {/* 1. قسم الأخبار العاجلة وقنوات البث المباشر (News & Live Channels) */}
            <div className="mt-14 mb-8" dir="rtl">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 xs:gap-3">
                  <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full animate-pulse" />
                  <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">قسم الأخبار العاجلة وقنوات البث المباشر 🔴</h2>
                </div>
                <button 
                  onClick={() => onNavigate('live:news')} 
                  className="text-xs sm:text-sm text-[#FF5733] hover:text-[#FF5733]/80 font-black transition-colors cursor-pointer"
                >
                  عرض الكل ←
                </button>
              </div>
              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-6">
                {displayLiveChannels.map((channel, index) => (
                  <motion.div
                    key={'livecurated-' + index}
                    whileHover={{ y: -5 }}
                    onClick={() => {
                      onNavigate('live:news');
                    }}
                    className="bg-slate-900/40 hover:bg-slate-900/80 rounded-2xl p-3 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer flex flex-col justify-between group shadow-lg"
                  >
                    <div>
                      <div className="relative overflow-hidden rounded-xl mb-3 aspect-video bg-gray-950 shadow-md">
                        <img 
                          src={channel.category === 'live' ? getChannelImage(channel.name, channel.image || '') : channel.image} 
                          alt={channel.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          referrerPolicy="no-referrer"
                        />
                        {/* Live pulsating tag */}
                        <span className="absolute top-2 right-2 bg-red-600 text-white text-[8px] xs:text-[9px] font-black px-2 py-1 rounded-md shadow-md flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                          <span>بث حي</span>
                        </span>
                      </div>
                      <h3 className="font-extrabold text-sm text-gray-100 group-hover:text-[#FF5733] transition-colors duration-300 mb-1">
                        {channel.name}
                      </h3>
                      <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed mb-4">{channel.description}</p>
                    </div>
                    <button
                      className="w-full py-2.5 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-[11px] font-black rounded-xl transition-all duration-300 shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current animate-pulse" />
                      <span>مشاهدة البث</span>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 2. المسلسلات المميزة (Featured Shows) */}
            <div className="mt-14 mb-8" dir="rtl">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 xs:gap-3">
                  <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full" />
                  <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">المسلسلات المميزة</h2>
                </div>
                <button 
                  onClick={() => onNavigate('series')} 
                  className="text-xs sm:text-sm text-[#FF5733] hover:text-[#FF5733]/80 font-black transition-colors cursor-pointer"
                >
                  عرض الكل ←
                </button>
              </div>
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                {displayFeaturedShows.map((show, index) => (
                  <motion.div
                    key={'featured-' + index}
                    whileHover={{ scale: 1.05, y: -4 }}
                    onClick={() => {
                      if (show.key) {
                        startPlayingItem(show);
                      } else {
                        handleCardClick(show);
                      }
                    }}
                    className="group bg-slate-900/40 hover:bg-slate-900/80 rounded-2xl p-2 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative overflow-hidden rounded-xl mb-2 shadow-md aspect-[2/3] bg-gray-950">
                      <img 
                        src={show.image} 
                        alt={show.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      {/* Badge overlay */}
                      <span className="absolute top-2 right-2 bg-[#FF5733] text-white text-[8px] xs:text-[9px] font-black px-2 py-0.5 rounded-md shadow-md">
                        {show.badge || 'مميز'}
                      </span>
                      {/* Year badge overlay */}
                      <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md text-white text-[8px] xs:text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {show.year || '2025'}
                      </span>
                      {/* Play Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 flex items-end p-3 transition-opacity duration-300">
                        <div className="w-full">
                          <p className="text-[9px] xs:text-[10px] text-gray-300 line-clamp-2 leading-relaxed mb-1">{show.description}</p>
                          <div className="flex items-center gap-1 text-[#FF5733]">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span className="text-[10px] font-black">تشغيل الآن</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-1 text-right">
                      <h3 className="font-extrabold text-xs text-gray-200 group-hover:text-[#FF5733] line-clamp-1 transition-colors duration-300">
                        {show.name}
                      </h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 2. الأكثر مشاهدة (Popular Shows) */}
            <div className="mt-12 mb-8" dir="rtl">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 xs:gap-3">
                  <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full" />
                  <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">الأكثر مشاهدة</h2>
                </div>
              </div>
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                {displayPopularShows.map((show, index) => (
                  <motion.div
                    key={'popular-' + index}
                    whileHover={{ scale: 1.05, y: -4 }}
                    onClick={() => {
                      if (show.key) {
                        startPlayingItem(show);
                      } else {
                        handleCardClick(show);
                      }
                    }}
                    className="group bg-slate-900/40 hover:bg-slate-900/80 rounded-2xl p-2 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative overflow-hidden rounded-xl mb-2 shadow-md aspect-[2/3] bg-gray-950">
                      <img 
                        src={show.image} 
                        alt={show.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      {/* Rating overlay */}
                      <span className="absolute top-2 right-2 bg-[#FF5733] text-white text-[8px] xs:text-[9px] font-black px-2 py-0.5 rounded-md shadow-md flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 fill-current" /> {show.rating || '8.8'}
                      </span>
                      {/* Genre overlay */}
                      <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md text-white text-[8px] xs:text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {show.badge || 'مميز'}
                      </span>
                      {/* Play Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 flex items-end p-3 transition-opacity duration-300">
                        <div className="w-full">
                          <p className="text-[9px] xs:text-[10px] text-gray-300 line-clamp-2 leading-relaxed mb-1">{show.description}</p>
                          <div className="flex items-center gap-1 text-[#FF5733]">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span className="text-[10px] font-black">تشغيل الآن</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-1 text-right">
                      <h3 className="font-extrabold text-xs text-gray-200 group-hover:text-[#FF5733] line-clamp-1 transition-colors duration-300">
                        {show.name}
                      </h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 3. مسلسلات رمضان (Ramadan Series) */}
            <div className="mt-12 mb-8" dir="rtl">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 xs:gap-3">
                  <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full animate-pulse" />
                  <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">مسلسلات رمضان المبارك 🌙</h2>
                </div>
                <button 
                  onClick={() => onNavigate('series:ramadan')} 
                  className="text-xs sm:text-sm text-[#FF5733] hover:text-[#FF5733]/80 font-black transition-colors cursor-pointer"
                >
                  عرض الكل ←
                </button>
              </div>
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                {displayRamadanShows.map((show, index) => (
                  <motion.div
                    key={'ramadan-' + index}
                    whileHover={{ scale: 1.05, y: -4 }}
                    onClick={() => {
                      if (show.key) {
                        startPlayingItem(show);
                      } else {
                        handleCardClick(show);
                      }
                    }}
                    className="group bg-slate-900/40 hover:bg-slate-900/80 rounded-2xl p-2 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative overflow-hidden rounded-xl mb-2 shadow-md aspect-[2/3] bg-gray-950">
                      <img 
                        src={show.image} 
                        alt={show.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[8px] xs:text-[9px] font-black px-2 py-0.5 rounded-md shadow-md">
                        {show.badge || 'رمضان'}
                      </span>
                      <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md text-white text-[8px] xs:text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {show.year || '2025'}
                      </span>
                      {/* Play Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 flex items-end p-3 transition-opacity duration-300">
                        <div className="w-full">
                          <p className="text-[9px] xs:text-[10px] text-gray-300 line-clamp-2 leading-relaxed mb-1">{show.description}</p>
                          <div className="flex items-center gap-1 text-[#FF5733]">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span className="text-[10px] font-black">تشغيل الآن</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-1 text-right">
                      <h3 className="font-extrabold text-xs text-gray-200 group-hover:text-[#FF5733] line-clamp-1 transition-colors duration-300">
                        {show.name}
                      </h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 4. مسلسلات خليجية (Gulf Series) */}
            <div className="mt-12 mb-8" dir="rtl">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 xs:gap-3">
                  <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full" />
                  <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">مسلسلات خليجية</h2>
                </div>
                <button 
                  onClick={() => onNavigate('series:gulf')} 
                  className="text-xs sm:text-sm text-[#FF5733] hover:text-[#FF5733]/80 font-black transition-colors cursor-pointer"
                >
                  عرض الكل ←
                </button>
              </div>
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                {displayGulfShows.map((show, index) => (
                  <motion.div
                    key={'gulf-' + index}
                    whileHover={{ scale: 1.05, y: -4 }}
                    onClick={() => {
                      if (show.key) {
                        startPlayingItem(show);
                      } else {
                        handleCardClick(show);
                      }
                    }}
                    className="group bg-slate-900/40 hover:bg-slate-900/80 rounded-2xl p-2 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative overflow-hidden rounded-xl mb-2 shadow-md aspect-[2/3] bg-gray-950">
                      <img 
                        src={show.image} 
                        alt={show.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-2 right-2 bg-[#FF5733] text-white text-[8px] xs:text-[9px] font-black px-2 py-0.5 rounded-md shadow-md">
                        {show.badge || 'خليجي'}
                      </span>
                      <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md text-white text-[8px] xs:text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {show.year || '2025'}
                      </span>
                      {/* Play Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 flex items-end p-3 transition-opacity duration-300">
                        <div className="w-full">
                          <p className="text-[9px] xs:text-[10px] text-gray-300 line-clamp-2 leading-relaxed mb-1">{show.description}</p>
                          <div className="flex items-center gap-1 text-[#FF5733]">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span className="text-[10px] font-black">تشغيل الآن</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-1 text-right">
                      <h3 className="font-extrabold text-xs text-gray-200 group-hover:text-[#FF5733] line-clamp-1 transition-colors duration-300">
                        {show.name}
                      </h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 5. أفضل أفلام بوليوود (Bollywood Movies) */}
            <div className="mt-12 mb-8" dir="rtl">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 xs:gap-3">
                  <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full" />
                  <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">أفضل أفلام بوليوود 🇮🇳</h2>
                </div>
                <button 
                  onClick={() => onNavigate('movies:indian')} 
                  className="text-xs sm:text-sm text-[#FF5733] hover:text-[#FF5733]/80 font-black transition-colors cursor-pointer"
                >
                  عرض الكل ←
                </button>
              </div>
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                {displayBollywoodMovies.map((movie, index) => (
                  <motion.div
                    key={'bollywood-' + index}
                    whileHover={{ scale: 1.05, y: -4 }}
                    onClick={() => {
                      if (movie.key) {
                        startPlayingItem(movie);
                      } else {
                        handleCardClick(movie);
                      }
                    }}
                    className="group bg-slate-900/40 hover:bg-slate-900/80 rounded-2xl p-2 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative overflow-hidden rounded-xl mb-2 shadow-md aspect-[2/3] bg-gray-950">
                      <img 
                        src={movie.image} 
                        alt={movie.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-2 right-2 bg-indigo-600 text-white text-[8px] xs:text-[9px] font-black px-2 py-0.5 rounded-md shadow-md flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 fill-current animate-pulse" /> {movie.rating || '9.0'}
                      </span>
                      <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md text-white text-[8px] xs:text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {movie.badge || 'أكشن'}
                      </span>
                      {/* Play Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 flex items-end p-3 transition-opacity duration-300">
                        <div className="w-full">
                          <p className="text-[9px] xs:text-[10px] text-gray-300 line-clamp-2 leading-relaxed mb-1">{movie.description}</p>
                          <div className="flex items-center gap-1 text-[#FF5733]">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span className="text-[10px] font-black">تشغيل الآن</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-1 text-right">
                      <h3 className="font-extrabold text-xs text-gray-200 group-hover:text-[#FF5733] line-clamp-1 transition-colors duration-300">
                        {movie.name}
                      </h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 6. المسلسلات التركية (Turkish Series) */}
            <div className="mt-12 mb-8" dir="rtl">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 xs:gap-3">
                  <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full" />
                  <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">المسلسلات التركية 🇹🇷</h2>
                </div>
                <button 
                  onClick={() => onNavigate('series:turkish')} 
                  className="text-xs sm:text-sm text-[#FF5733] hover:text-[#FF5733]/80 font-black transition-colors cursor-pointer"
                >
                  عرض الكل ←
                </button>
              </div>
              <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                {displayTurkishShows.map((show, index) => (
                  <motion.div
                    key={'turkish-' + index}
                    whileHover={{ scale: 1.05, y: -4 }}
                    onClick={() => {
                      if (show.key) {
                        startPlayingItem(show);
                      } else {
                        handleCardClick(show);
                      }
                    }}
                    className="group bg-slate-900/40 hover:bg-slate-900/80 rounded-2xl p-2 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative overflow-hidden rounded-xl mb-2 shadow-md aspect-[2/3] bg-gray-950">
                      <img 
                        src={show.image} 
                        alt={show.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute top-2 right-2 bg-[#FF5733] text-white text-[8px] xs:text-[9px] font-black px-2 py-0.5 rounded-md shadow-md">
                        {show.badge || 'تركي'}
                      </span>
                      <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-md text-white text-[8px] xs:text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {show.year || '2025'}
                      </span>
                      {/* Play Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 flex items-end p-3 transition-opacity duration-300">
                        <div className="w-full">
                          <p className="text-[9px] xs:text-[10px] text-gray-300 line-clamp-2 leading-relaxed mb-1">{show.description}</p>
                          <div className="flex items-center gap-1 text-[#FF5733]">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span className="text-[10px] font-black">تشغيل الآن</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-1 text-right">
                      <h3 className="font-extrabold text-xs text-gray-200 group-hover:text-[#FF5733] line-clamp-1 transition-colors duration-300">
                        {show.name}
                      </h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 7. طبخات رمضان (Ramadan Recipes) */}
            <div className="mt-12 mb-8" dir="rtl">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 xs:gap-3">
                  <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full" />
                  <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-300 bg-clip-text">طبخات رمضان المبارك 🍲</h2>
                </div>
                <button 
                  onClick={() => onNavigate('recipes')} 
                  className="text-xs sm:text-sm text-[#FF5733] hover:text-[#FF5733]/80 font-black transition-colors cursor-pointer"
                >
                  عرض الكل ←
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {displayRecipes.map((recipe, index) => (
                  <motion.div
                    key={'recipe-' + index}
                    whileHover={{ y: -5 }}
                    onClick={() => {
                      if (recipe.key) {
                        startPlayingItem(recipe);
                      } else {
                        handleCardClick({ ...recipe, category: 'movies' });
                      }
                    }}
                    className="bg-slate-900/40 hover:bg-slate-900/80 rounded-2xl p-3 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer flex flex-col justify-between group shadow-lg"
                  >
                    <div>
                      <div className="relative overflow-hidden rounded-xl mb-3 aspect-video bg-gray-950 shadow-md">
                        <img 
                          src={recipe.image} 
                          alt={recipe.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          referrerPolicy="no-referrer"
                        />
                        {/* Duration overlay */}
                        <span className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-white text-[9px] font-extrabold px-2.5 py-1 rounded-lg flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#FF5733]" />
                          <span>{recipe.duration || '30 دقيقة'}</span>
                        </span>
                      </div>
                      <h3 className="font-extrabold text-sm text-gray-100 group-hover:text-[#FF5733] transition-colors duration-300 mb-1">
                        {recipe.name}
                      </h3>
                      <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed mb-4">{recipe.description}</p>
                    </div>
                    <button
                      className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-gray-200 hover:text-white text-[11px] font-black rounded-xl transition-all duration-300 border border-white/5 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-[#FF5733]" />
                      <span>عرض الوصفة وطريقة التحضير</span>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 8. تصفح حسب التصنيف (Browse by Category) */}
            <div className="mt-12 mb-8" dir="rtl">
              <div className="flex items-center gap-2 xs:gap-3 mb-6 border-b border-white/5 pb-3">
                <div className="h-6 xs:h-8 w-1 bg-[#FF5733] rounded-full" />
                <h2 className="text-lg xs:text-xl sm:text-2xl font-black text-transparent bg-gradient-to-l from-white to-gray-400 bg-clip-text">تصفح حسب التصنيف</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { name: "رومانسي", icon: <Heart className="w-8 h-8 text-[#FF5733] mb-2 group-hover:scale-110 transition-transform duration-300" /> },
                  { name: "أكشن", icon: <Sword className="w-8 h-8 text-[#FF5733] mb-2 group-hover:scale-110 transition-transform duration-300" /> },
                  { name: "كوميدي", icon: <Smile className="w-8 h-8 text-[#FF5733] mb-2 group-hover:scale-110 transition-transform duration-300" /> },
                  { name: "رعب", icon: <Ghost className="w-8 h-8 text-[#FF5733] mb-2 group-hover:scale-110 transition-transform duration-300" /> },
                  { name: "دراما", icon: <Film className="w-8 h-8 text-[#FF5733] mb-2 group-hover:scale-110 transition-transform duration-300" /> },
                  { name: "مغامرة", icon: <Compass className="w-8 h-8 text-[#FF5733] mb-2 group-hover:scale-110 transition-transform duration-300" /> },
                ].map((item, index) => (
                  <motion.div
                    key={'genre-' + index}
                    whileHover={{ scale: 1.05, y: -3 }}
                    onClick={() => handleGenreClick(item.name)}
                    className="bg-slate-900/50 hover:bg-slate-900 border border-white/5 hover:border-[#FF5733]/20 rounded-2xl p-4 flex flex-col items-center justify-center h-32 transition-all duration-300 cursor-pointer text-center group select-none shadow-md"
                  >
                    {item.icon}
                    <span className="font-extrabold text-xs text-gray-200 group-hover:text-[#FF5733] transition-colors">{item.name}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>

      {/* User Profile Modal */}
      <AnimatePresence>
        {isProfileOpen && (
          <UserProfileModal 
            isOpen={isProfileOpen} 
            onClose={() => setIsProfileOpen(false)} 
            onSignOut={onAdminLogin} 
            favorites={[]}
            shows={[]}
            onShowClick={() => {}}
          />
        )}
      </AnimatePresence>

      {/* Cinematic Search Video Player Pop-up Dialog */}
      <AnimatePresence>
        {activePlayItem && (
          <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 bg-black/95 backdrop-blur-md overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              transition={{ type: "spring", duration: 0.6 }}
              className="bg-gray-900 border border-blue-500/20 rounded-2xl sm:rounded-[32px] overflow-hidden max-w-5xl w-full shadow-[0_0_40px_rgba(59,130,246,0.15)] relative my-4 sm:my-8 animate-fade-in"
            >
              {/* Header */}
              <div className="p-3 sm:p-4 bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950 border-b border-white/5 flex items-center justify-between" dir="rtl">
                <div className="flex items-center gap-2">
                  <div className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                  </div>
                  <h3 className="font-black text-xs sm:text-sm md:text-base text-white tracking-tight">
                    {activePlayItem.category === 'series' && activeEpisode ? `${activePlayItem.name} • ${activeEpisode.name}` : activePlayItem.name}
                  </h3>
                </div>
                <button 
                  onClick={closePlayer}
                  className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-gray-800/80 hover:bg-red-600 hover:text-white transition-all text-gray-400 cursor-pointer border border-white/5"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 lg:grid-cols-12" dir="rtl">
                {/* Right / Main Stream Column: Video Player, Seasons, Episodes, Downloads */}
                <div className="lg:col-span-8 border-l border-white/5 bg-gray-950/30 flex flex-col justify-between">
                  
                  {/* Streaming quality selector */}
                  {(() => {
                    const targetMedia = (activePlayItem.category === 'series' && activeEpisode) ? activeEpisode : activePlayItem;
                    return (
                      <>
                        <div className="p-2 sm:p-3 bg-gray-950/50 border-b border-white/5 flex flex-wrap gap-1.5 items-center justify-center">
                          <span className="text-[10px] sm:text-xs text-blue-400 font-extrabold flex items-center gap-1.5 ml-1">
                            <Server className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
                            اختر جودة البث (الخادم):
                          </span>
                          
                          {targetMedia.high && (
                            <button 
                              onClick={() => setCurrentStreamUrl(targetMedia.high || '')}
                              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${currentStreamUrl === targetMedia.high ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md scale-105 border border-red-500/30' : 'bg-gray-900 border border-white/5 text-gray-300 hover:bg-gray-800'}`}
                            >
                              <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                              🔴 عالية HD
                            </button>
                          )}
                          {targetMedia.medium && (
                            <button 
                              onClick={() => setCurrentStreamUrl(targetMedia.medium || '')}
                              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${currentStreamUrl === targetMedia.medium ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md scale-105 border border-orange-400/30' : 'bg-gray-900 border border-white/5 text-gray-300 hover:bg-gray-800'}`}
                            >
                              🟡 متوسطة SD
                            </button>
                          )}
                          {targetMedia.low && (
                            <button 
                              onClick={() => setCurrentStreamUrl(targetMedia.low || '')}
                              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${currentStreamUrl === targetMedia.low ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-md scale-105 border border-green-400/30' : 'bg-gray-900 border border-white/5 text-gray-300 hover:bg-gray-800'}`}
                            >
                              🟢 منخفضة LQ
                            </button>
                          )}
                          {targetMedia.mobile && (
                            <button 
                              onClick={() => setCurrentStreamUrl(targetMedia.mobile || '')}
                              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${currentStreamUrl === targetMedia.mobile ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md scale-105 border border-blue-400/30' : 'bg-gray-900 border border-white/5 text-gray-300 hover:bg-gray-800'}`}
                            >
                              📱 الجوال 3G
                            </button>
                          )}
                          {targetMedia.link && (
                            <button 
                              onClick={() => setCurrentStreamUrl(targetMedia.link || '')}
                              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${currentStreamUrl === targetMedia.link ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md scale-105 border border-indigo-400/30' : 'bg-gray-900 border border-white/5 text-gray-300 hover:bg-gray-800'}`}
                            >
                              🔗 مخصص
                            </button>
                          )}
                        </div>

                        {/* Video Player Display Container */}
                        <div className="relative aspect-video bg-black flex items-center justify-center p-1 border-b border-white/5 group shadow-inner">
                          {currentStreamUrl ? (
                            <video 
                              key={currentStreamUrl}
                              src={currentStreamUrl} 
                              controls 
                              autoPlay 
                              className="w-full h-full object-contain rounded-xl sm:rounded-2xl shadow-2xl max-h-[30vh] sm:max-h-[50vh]"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-center p-6">
                              <AlertCircle className="w-10 h-10 text-yellow-500 mb-2 animate-bounce" />
                              <p className="text-gray-400 font-bold text-xs">رابط هذا البث غير متوفر حالياً.</p>
                            </div>
                          )}
                        </div>

                        {/* Professional Alert & Report Button Section for channels only */}
                        {activePlayItem.category === 'live' && (
                          <div className="m-3 sm:m-5 bg-gradient-to-r from-yellow-500/10 via-amber-500/5 to-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md text-right" dir="rtl">
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-yellow-500/15 rounded-xl border border-yellow-500/20 text-yellow-500 mt-0.5 animate-pulse">
                                <AlertCircle className="w-4 h-4" />
                              </div>
                              <div>
                                <h5 className="text-[11px] sm:text-xs font-black text-amber-400">تنويه البث المباشر ⚠️</h5>
                                <p className="text-[10px] sm:text-xs text-gray-300 font-bold leading-relaxed mt-1">
                                  يرجى الانتظار حتى يتم عرض البث المباشر.. إذا استمرت المشكلة يرجى إخبارنا عبر زر ابلاغ عن قناة لا تعمل..
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => setIsReportModalOpen(true)}
                              className="px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-[10px] sm:text-xs font-black rounded-xl transition-all duration-300 shadow-lg shadow-red-600/15 flex items-center gap-1.5 cursor-pointer border border-red-500/30 whitespace-nowrap"
                            >
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>ابلاغ عن قناة لا تعمل</span>
                            </button>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {/* Series Seasons & Episodes selection UI */}
                  {activePlayItem.category === 'series' && (
                    <div className="border-b border-white/5 bg-gray-950/40 py-3 text-right">
                      {/* Seasons selection tabs */}
                      {seasons.length > 0 && (
                        <div className="flex gap-1.5 overflow-x-auto pb-2 px-4 sm:px-6 scrollbar-thin">
                          {seasons.map((season) => (
                            <button
                              key={season.key}
                              onClick={() => setSelectedSeason(season)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all whitespace-nowrap cursor-pointer border ${
                                selectedSeason?.key === season.key
                                  ? 'bg-blue-600 text-white border-blue-500 shadow-md scale-105'
                                  : 'bg-gray-900/60 text-gray-400 border-white/5 hover:text-white'
                              }`}
                            >
                              {season.name}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Episodes Grid */}
                      {episodes.length > 0 ? (
                        <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 gap-1.5 px-4 sm:px-6 max-h-36 sm:max-h-48 overflow-y-auto scrollbar-thin py-1 sm:py-2">
                          {episodes.map((ep) => (
                            <button
                              key={ep.key}
                              onClick={() => playEpisode(ep)}
                              className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold transition-all border flex items-center justify-center gap-1 cursor-pointer ${
                                activeEpisode?.key === ep.key
                                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500 shadow-md scale-105'
                                  : 'bg-gray-900/50 text-gray-300 border-white/5 hover:border-white/10 hover:text-white'
                              }`}
                            >
                              <Play className="w-2.5 h-2.5 fill-current" />
                              <span>{ep.name}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        seasons.length > 0 && (
                          <div className="text-center py-3 text-gray-500 text-[10px] sm:text-xs font-bold">لا توجد حلقات متوفرة حالياً في هذا الموسم.</div>
                        )
                      )}
                    </div>
                  )}

                  {/* Separate Watch and Download Buttons Area */}
                  {(() => {
                    const targetMedia = (activePlayItem.category === 'series' && activeEpisode) ? activeEpisode : activePlayItem;
                    const hasDownloads = !!(targetMedia.dlHigh || targetMedia.dlMedium || targetMedia.dlLow || targetMedia.dlMobile);
                    
                    return (
                      <div className="p-3 sm:p-5 bg-gray-950/50 border-t border-white/5 flex flex-col gap-2.5 sm:gap-4">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <Download className="w-4 h-4 text-green-500" />
                            <h4 className="text-xs sm:text-sm font-black text-white">روابط التحميل المباشرة:</h4>
                          </div>
                          {!hasDownloads && (
                            <span className="text-[10px] sm:text-xs text-gray-500 font-bold">التحميل غير متوفر لهذه الحلقة حالياً.</span>
                          )}
                        </div>

                        {hasDownloads && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                            {targetMedia.dlHigh && (
                              <a
                                href={targetMedia.dlHigh}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-lg text-[10px] sm:text-xs font-black shadow text-center flex items-center justify-center gap-1 transition-all duration-300 hover:scale-[1.02] active:scale-95"
                              >
                                <DownloadCloud className="w-3.5 h-3.5" />
                                <span>تحميل HD عالية</span>
                              </a>
                            )}
                            {targetMedia.dlMedium && (
                              <a
                                href={targetMedia.dlMedium}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-[10px] sm:text-xs font-black shadow text-center flex items-center justify-center gap-1 transition-all duration-300 hover:scale-[1.02] active:scale-95"
                              >
                                <DownloadCloud className="w-3.5 h-3.5" />
                                <span>تحميل SD متوسطة</span>
                              </a>
                            )}
                            {targetMedia.dlLow && (
                              <a
                                href={targetMedia.dlLow}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-lg text-[10px] sm:text-xs font-black shadow text-center flex items-center justify-center gap-1 transition-all duration-300 hover:scale-[1.02] active:scale-95"
                              >
                                <DownloadCloud className="w-3.5 h-3.5" />
                                <span>تحميل LQ منخفضة</span>
                              </a>
                            )}
                            {targetMedia.dlMobile && (
                              <a
                                href={targetMedia.dlMobile}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg text-[10px] sm:text-xs font-black shadow text-center flex items-center justify-center gap-1 transition-all duration-300 hover:scale-[1.02] active:scale-95"
                              >
                                <DownloadCloud className="w-3.5 h-3.5" />
                                <span>تحميل للجوال</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                </div>

                {/* Left Column: Poster Image, Category Badge, Year, Story & Details */}
                <div className="lg:col-span-4 p-4 sm:p-6 bg-gradient-to-b from-gray-900 to-gray-950 flex flex-col gap-4 sm:gap-6 text-right">
                  {/* Poster Image */}
                  <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-white/5 shadow-2xl aspect-[3/4] bg-gray-950 max-w-[130px] sm:max-w-none mx-auto sm:w-full">
                    {activePlayItem.image ? (
                      <img 
                        src={activePlayItem.image} 
                        alt={activePlayItem.name} 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                        <Tv className="w-12 h-12 text-slate-700" />
                      </div>
                    )}
                    <span className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 bg-blue-600/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-[9px] sm:text-xs font-extrabold text-white">
                      الملكي نت TV
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-blue-500/10 text-blue-300 border border-blue-500/10 text-[10px] sm:text-xs px-2.5 py-0.5 rounded-xl font-bold">
                        {getCategoryBadgeLabel(activePlayItem.category)}
                      </span>
                      {activePlayItem.year && (
                        <span className="bg-slate-800 text-gray-300 text-[10px] sm:text-xs px-2.5 py-0.5 rounded-xl font-bold">
                          سنة الإصدار: {activePlayItem.year}
                        </span>
                      )}
                    </div>
                    
                    {activePlayItem.description && (
                      <div className="mt-1">
                        <h4 className="text-[10px] sm:text-xs font-black text-blue-400 mb-1.5 flex items-center gap-1 justify-end">
                          <span>القصة والتفاصيل</span>
                          <Info className="w-3.5 h-3.5" />
                        </h4>
                        <p className="text-[11px] sm:text-xs text-gray-300 leading-relaxed font-bold max-h-32 sm:max-h-48 overflow-y-auto pr-1">
                          {activePlayItem.description}
                        </p>
                      </div>
                    )}

                    {/* Rating System */}
                    <RatingSystem 
                      itemKey={activePlayItem.key} 
                      category={activePlayItem.category || ''} 
                      itemName={activePlayItem.name} 
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Real-time Notifications Stack */}
      <div className="fixed top-24 left-4 right-4 sm:right-auto z-[999] flex flex-col gap-3 sm:max-w-sm pointer-events-none" dir="rtl">
        <AnimatePresence>
          {notifications.map(({ id, item }) => {
            const displayTitle = getCategoryBadgeLabel(item.category);
            const imgUrl = item.category === 'live' ? getChannelImage(item.name, item.image || '') : item.image;
            
            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, x: -50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -30, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                className="pointer-events-auto w-full bg-slate-900/95 border border-blue-500/30 hover:border-blue-500 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] p-4 flex gap-4 items-center overflow-hidden relative group"
              >
                {/* Decorative golden linear light bar */}
                <div className="absolute top-0 right-0 left-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-400 to-amber-500" />
                
                {/* Close Button */}
                <button 
                  onClick={() => setNotifications(prev => prev.filter(n => n.id !== id))}
                  className="absolute top-3 left-3 text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Item Thumbnail */}
                <div className="w-12 h-12 bg-gray-950 border border-white/10 rounded-xl overflow-hidden flex items-center justify-center p-1 shrink-0">
                  {imgUrl ? (
                    <img src={imgUrl} alt={item.name} className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
                  ) : (
                    <Tv className="w-6 h-6 text-blue-500" />
                  )}
                </div>

                {/* Content Details */}
                <div className="flex-1 min-w-0 pl-4 text-right">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-extrabold bg-blue-500/20 text-blue-300 border border-blue-500/20 px-1.5 py-0.5 rounded">
                      {displayTitle}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                      تحديث فوري
                    </span>
                  </div>
                  <h4 className="font-extrabold text-sm text-white truncate mb-1">
                    {item.name}
                  </h4>
                  <button 
                    onClick={() => {
                      startPlayingItem(item);
                      // Clear this specific notification
                      setNotifications(prev => prev.filter(n => n.id !== id));
                    }}
                    className="text-xs font-black text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>شاهد المحتوى الآن</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <ChannelReportModal 
        isOpen={isReportModalOpen} 
        onClose={() => setIsReportModalOpen(false)} 
        channelName={activePlayItem?.name || ''} 
        streamUrl={currentStreamUrl} 
      />
    </div>
  );
}

