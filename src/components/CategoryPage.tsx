import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { ref, onValue } from 'firebase/database';
import { ArrowRight, MonitorPlay, Play, Server, X, Film, Tv, Sparkles, AlertCircle, Calendar, Download, DownloadCloud, ExternalLink, Clock, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import RatingSystem from './RatingSystem';
import ChannelReportModal from './ChannelReportModal';

interface MediaItem {
  key: string;
  name: string;
  image: string;
  description?: string;
  category?: string;
  high?: string;
  medium?: string;
  low?: string;
  mobile?: string;
  link?: string;
  year?: string;
}

const LIVE_SUBCATEGORIES = [
  { id: 'news', name: '📰 قنوات الأخبار' },
  { id: 'bein', name: '🏟️ قنوات beIN' },
  { id: 'ssc', name: '⚽ قنوات SSC' },
  { id: 'sports', name: '🎽 قنوات رياضية' },
  { id: 'documentary', name: '🎬 قنوات وثائقية' },
  { id: 'kids', name: '🎈 قنوات أطفال' },
  { id: 'variety', name: '📺 قنوات منوعة' },
];

const SERIES_SUBCATEGORIES = [
  { id: 'yemeni', name: '🇾🇪 مسلسلات يمنية' },
  { id: 'arabic', name: '🇸🇦 مسلسلات عربية' },
  { id: 'egyptian', name: '🇪🇬 مسلسلات مصرية' },
  { id: 'turkish', name: '🇹🇷 مسلسلات تركية' },
  { id: 'indian', name: '🇮🇳 مسلسلات هندية' },
  { id: 'foreign', name: '🇺🇸 مسلسلات أجنبية' },
  { id: 'ramadan', name: '🌙 مسلسلات رمضان المبارك' },
  { id: 'gulf', name: '🇰🇼 مسلسلات خليجية' },
];

const MOVIES_SUBCATEGORIES = [
  { id: 'arabic', name: '🍿 أفلام عربية' },
  { id: 'foreign', name: '🎬 أفلام أجنبية' },
  { id: 'turkish', name: '🇹🇷 أفلام تركية' },
  { id: 'indian', name: '🇮🇳 أفلام هندية' },
];

export function getChannelImage(name: string, currentImage: string): string {
  if (currentImage && currentImage.startsWith('http')) return currentImage;
  const n = (name || '').toString().toLowerCase().trim();
  if (n.includes('bein hd') || n.includes('beinhd')) return 'https://www3.0zz0.com/2022/04/17/08/827811112.png';
  if (n.includes('bein sd') || n.includes('beinsd')) return 'https://www3.0zz0.com/2022/04/17/08/827811112.png';
  if (n.includes('bein low') || n.includes('beinlow')) return 'https://www3.0zz0.com/2022/04/17/08/827811112.png';
  if (n.includes('bein ent') || n.includes('bein entertainment') || n.includes('beinent') || n.includes('bein_ent')) return 'https://www7.0zz0.com/2022/04/17/08/935501486.png';
  if (n.includes('bein')) return 'https://www3.0zz0.com/2022/04/17/08/827811112.png';
  if (n.includes('ssc') || n.includes('sport') || n.includes('رياضة') || n.includes('sports')) return 'https://www7.0zz0.com/2022/04/17/08/167880274.png';
  if (n.includes('mbc')) return 'https://www7.0zz0.com/2022/04/17/08/259814426.png';
  if (n.includes('kids') || n.includes('أطفال') || n.includes('كرتون')) return 'https://www2.0zz0.com/2022/04/17/08/751229598.png';
  if (n.includes('world') || n.includes('وثائقي') || n.includes('documentary')) return 'https://www2.0zz0.com/2022/04/17/08/734933155.png';
  if (n.includes('arabic') || n.includes('عربي') || n.includes('أخبار') || n.includes('news')) return 'https://www2.0zz0.com/2022/04/17/08/483958986.png';
  if (n.includes('music') || n.includes('أغاني') || n.includes('موسيقى')) return 'https://www3.0zz0.com/2022/04/17/09/597694594.png';
  if (n.includes('وياك') || n.includes('weyyak')) return 'https://www3.0zz0.com/2022/04/17/09/642248663.png';
  if (n.includes('rotana') || n.includes('روتانا')) return 'https://www3.0zz0.com/2022/04/17/09/170931223.png';
  if (n.includes('osn')) return 'https://www10.0zz0.com/2022/04/17/09/317871883.png';
  if (n.includes('vip')) return 'https://www10.0zz0.com/2022/04/17/09/442952976.png';
  if (n.includes('shahed') || n.includes('شاهد')) return 'https://www9.0zz0.com/2022/04/08/19/553771579.jpeg';
  return currentImage || 'https://www7.0zz0.com/2022/04/17/08/167880274.png';
}

const FALLBACK_DATA: Record<string, Record<string, MediaItem[]>> = {
  live: {
    news: [
      {
        key: 'fb-news-1',
        name: 'قناة الجزيرة مباشر',
        image: 'https://public.readdy.ai/ai/img_res/3180238ec265ea9c799bf5a806c35465.jpg',
        description: 'البث المباشر لقناة الجزيرة الإخبارية لمتابعة الأحداث على مدار الساعة.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        medium: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      },
      {
        key: 'fb-news-2',
        name: 'قناة العربية الأخبارية',
        image: 'https://public.readdy.ai/ai/img_res/3180238ec265ea9c799bf5a806c35465.jpg',
        description: 'البث الحي لقناة العربية لمتابعة آخر التطورات الإقليمية والعالمية.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        medium: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      },
      {
        key: 'fb-news-3',
        name: 'قناة الحدث مباشر',
        image: 'https://public.readdy.ai/ai/img_res/3180238ec265ea9c799bf5a806c35465.jpg',
        description: 'تغطية إخبارية مكثفة ومباشرة لكافة الأحداث والملفات الساخنة.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        medium: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    bein: [
      {
        key: 'fb-bein-1',
        name: 'beIN SPORTS 1 HD',
        image: 'https://www3.0zz0.com/2022/04/17/08/827811112.png',
        description: 'قناة بي إن سبورتس الأولى بث مباشر بدون تقطيع بأعلى جودة.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      },
      {
        key: 'fb-bein-2',
        name: 'beIN SPORTS 2 HD',
        image: 'https://www3.0zz0.com/2022/04/17/08/827811112.png',
        description: 'قناة بي إن سبورتس الثانية للبث المباشر والمباريات الحصرية.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    ssc: [
      {
        key: 'fb-ssc-1',
        name: 'SSC SPORT 1 HD',
        image: 'https://www7.0zz0.com/2022/04/17/08/167880274.png',
        description: 'قناة إس إس سي الرياضية السعودية الأولى لنقل دوري روشن السعودي.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      },
      {
        key: 'fb-ssc-2',
        name: 'SSC SPORT Extra HD',
        image: 'https://www7.0zz0.com/2022/04/17/08/167880274.png',
        description: 'قناة إس إس سي الرياضية الإضافية لنقل الفعاليات الرياضية الكبرى.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    sports: [
      {
        key: 'fb-sports-1',
        name: 'قناة الكأس 1 HD',
        image: 'https://www7.0zz0.com/2022/04/17/08/167880274.png',
        description: 'البث الحي لقناة الكأس الرياضية القطرية المفتوحة.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      },
      {
        key: 'fb-sports-2',
        name: 'أبوظبي الرياضية 1',
        image: 'https://www7.0zz0.com/2022/04/17/08/167880274.png',
        description: 'البث المباشر لقناة أبوظبي الرياضية الأولى بجودة عالية.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    documentary: [
      {
        key: 'fb-doc-1',
        name: 'ناشونال جيوغرافيك أبوظبي',
        image: 'https://www2.0zz0.com/2022/04/17/08/734933155.png',
        description: 'البث المباشر لقناة ناشونال جيوغرافيك الوثائقية باللغة العربية.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    kids: [
      {
        key: 'fb-kids-1',
        name: 'سبيستون Spacetoon',
        image: 'https://www2.0zz0.com/2022/04/17/08/751229598.png',
        description: 'قناة شباب المستقبل سبيستون بث حي متواصل.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    variety: [
      {
        key: 'fb-var-1',
        name: 'MBC 1 HD',
        image: 'https://www7.0zz0.com/2022/04/17/08/259814426.png',
        description: 'قناة إم بي سي الأولى للبث المباشر والبرامج المتنوعة.',
        category: 'live',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ]
  },
  series: {
    yemeni: [
      {
        key: 'fb-s-yemeni-1',
        name: 'مسلسل لقمة عيش',
        image: 'https://public.readdy.ai/ai/img_res/90ba323f7bd152246ab776022acaad17.jpg',
        description: 'مسلسل كوميدي يمني يناقش قضايا مجتمعية هامة بقالب ساخر مشوق.',
        category: 'yemeni',
        year: '2025',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    arabic: [
      {
        key: 'fb-s-arabic-1',
        name: 'مسلسل جعفر العمدة',
        image: 'https://public.readdy.ai/ai/img_res/2421b638d12eefeaa0dbea0d4b24f67a.jpg',
        description: 'دراما اجتماعية مصرية مشوقة حول جعفر العمدة وصراعاته العائلية.',
        category: 'arabic',
        year: '2024',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    turkish: [
      {
        key: 'fb-s-turkish-1',
        name: 'مسلسل المؤسس عثمان',
        image: 'https://public.readdy.ai/ai/img_res/6765792da0d7ce2fbc0430dd8a901ff2.jpg',
        description: 'الملحمة التاريخية لتأسيس الدولة العثمانية والفتوحات الكبرى.',
        category: 'turkish',
        year: '2025',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    ramadan: [
      {
        key: 'fb-s-ramadan-1',
        name: 'مسلسل ليالي رمضان',
        image: 'https://public.readdy.ai/ai/img_res/4324de71114b4b1661233de3ceb1fcb3.jpg',
        description: 'أجواء رمضانية دافئة وقصص عائلية تلامس الوجدان وتناقش قضايا مجتمعية.',
        category: 'ramadan',
        year: '2025',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    gulf: [
      {
        key: 'fb-s-gulf-1',
        name: 'مسلسل شباب البومب 12',
        image: 'https://public.readdy.ai/ai/img_res/9b91ee04c2e0de1c22e8d45f5c4194f7.jpg',
        description: 'مغامرات ومفارقات شبابية كوميدية ساخرة تسلط الضوء على واقع الشباب الخليجي.',
        category: 'gulf',
        year: '2025',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ]
  },
  movies: {
    arabic: [
      {
        key: 'fb-m-arabic-1',
        name: 'فيلم البدلة',
        image: 'https://public.readdy.ai/ai/img_res/204daa0a1b2ab3ffb52813fcef88998a.jpg',
        description: 'فيلم كوميدي مصر متميز حول صديقين ينتحلان صفة ضباط شرطة.',
        category: 'arabic',
        year: '2023',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ],
    foreign: [
      {
        key: 'fb-m-foreign-1',
        name: 'فيلم أفاتار: طريق الماء',
        image: 'https://public.readdy.ai/ai/img_res/ef73d6f5efb5c99e1d1dd9fb97169fb0.jpg',
        description: 'فيلم مغامرة وخيال علمي مذهل في أعماق كوكب باندورا المائي.',
        category: 'foreign',
        year: '2024',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ]
  },
  programs: {
    all: [
      {
        key: 'fb-prog-1',
        name: 'برنامج قلبي اطمأن',
        image: 'https://public.readdy.ai/ai/img_res/6fb0938f1344ec53bd6d4d0edcb56e30.jpg',
        description: 'برنامج خيري إنساني متميز مع الشاب غيث لتقديم العون للمحتاجين.',
        category: 'programs',
        year: '2025',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ]
  },
  anime: {
    all: [
      {
        key: 'fb-anime-1',
        name: 'أنمي ون بيس One Piece',
        image: 'https://public.readdy.ai/ai/img_res/c13bfb8184a092da7321de3c6d25f7b0.jpg',
        description: 'مغامرات لوفي وطاقمه للبحث عن الكنز الأسطوري ون بيس ليصبح ملك القراصنة.',
        category: 'anime',
        year: '2025',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ]
  },
  wrestling: {
    all: [
      {
        key: 'fb-wrest-1',
        name: 'عرض الرو WWE RAW',
        image: 'https://public.readdy.ai/ai/img_res/ef73d6f5efb5c99e1d1dd9fb97169fb0.jpg',
        description: 'أقوى مواجهات وعروض المصارعة الحرة الأسبوعية مباشر ومترجم.',
        category: 'wrestling',
        year: '2025',
        high: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      }
    ]
  }
};

function getLocalFallbackItems(mainCat: string, subCat: string): MediaItem[] {
  const catData = FALLBACK_DATA[mainCat];
  if (!catData) return [];
  
  const key = subCat || 'all';
  return catData[key] || catData['all'] || Object.values(catData)[0] || [];
}

export default function CategoryPage({ categoryId, onBack }: { categoryId: string; onBack: () => void }) {
  const [mainCategoryId, initialSub] = categoryId.split(':');
  const [activeSub, setActiveSub] = useState<string>('');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activePlayItem, setActivePlayItem] = useState<MediaItem | null>(null);
  const [currentStreamUrl, setCurrentStreamUrl] = useState<string>('');
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);

  // Series Seasons & Episodes selection states
  const [seasons, setSeasons] = useState<any[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<any | null>(null);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [activeEpisode, setActiveEpisode] = useState<any | null>(null);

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

  const subcategoriesToRender = React.useMemo(() => {
    if (dbCategories.length > 0) {
      return dbCategories
        .filter(c => c.type === mainCategoryId)
        .map(c => ({ id: c.key, name: c.name }));
    }
    // Fallbacks
    if (mainCategoryId === 'live') return LIVE_SUBCATEGORIES;
    if (mainCategoryId === 'series') return SERIES_SUBCATEGORIES;
    if (mainCategoryId === 'movies') return MOVIES_SUBCATEGORIES;
    return [];
  }, [dbCategories, mainCategoryId]);

  // Determine initial subcategory based on main category
  useEffect(() => {
    if (initialSub) {
      setActiveSub(initialSub);
    } else if (subcategoriesToRender.length > 0) {
      setActiveSub(subcategoriesToRender[0].id);
    } else {
      setActiveSub(''); // For categories without subcategories like programs, anime, wrestling
    }
  }, [initialSub, subcategoriesToRender]);

  // Fetch data from Firebase
  useEffect(() => {
    setLoading(true);
    let dbPath = '';

    if (mainCategoryId === 'live') {
      // In live category, we fetch from 'channels/' + activeSub
      dbPath = activeSub ? `channels/${activeSub}` : '';
    } else if (mainCategoryId === 'series') {
      dbPath = 'series';
    } else if (mainCategoryId === 'movies') {
      dbPath = 'movies';
    } else {
      // For programs, anime, wrestling
      dbPath = mainCategoryId;
    }

    if (!dbPath) {
      setItems(getLocalFallbackItems(mainCategoryId, activeSub));
      setLoading(false);
      return;
    }

    // Set a safety timeout of 3.5 seconds to prevent hanging on slow connection or misconfigured database
    const timeoutId = setTimeout(() => {
      setItems(getLocalFallbackItems(mainCategoryId, activeSub));
      setLoading(false);
    }, 3500);

    const dataRef = ref(db, dbPath);
    const unsubscribe = onValue(dataRef, (snapshot) => {
      clearTimeout(timeoutId);
      const data = snapshot.val();
      if (data) {
        let fetchedList = Object.entries(data).map(([key, value]) => ({
          key,
          ...(value as any),
        }));

        // Client-side filtering for sub-categories of series & movies
        if (mainCategoryId === 'series' && activeSub) {
          fetchedList = fetchedList.filter(item => item.category === activeSub);
        } else if (mainCategoryId === 'movies' && activeSub) {
          fetchedList = fetchedList.filter(item => item.category === activeSub);
        }

        // If the database path returned data but our filtered list is empty,
        // we can still fall back to local curated data so the page isn't blank!
        if (fetchedList.length === 0) {
          fetchedList = getLocalFallbackItems(mainCategoryId, activeSub);
        }

        setItems(fetchedList);
      } else {
        // Database is empty for this path, use local fallback items!
        setItems(getLocalFallbackItems(mainCategoryId, activeSub));
      }
      setLoading(false);
    }, (error) => {
      clearTimeout(timeoutId);
      console.error("Firebase fetch error:", error);
      // Connection failed, use local fallback items so the app is still beautiful and functional!
      setItems(getLocalFallbackItems(mainCategoryId, activeSub));
      setLoading(false);
    });

    return () => {
      clearTimeout(timeoutId);
      unsubscribe();
    };
  }, [mainCategoryId, activeSub]);

  // Fetch episodes for the selected season of series
  useEffect(() => {
    if (mainCategoryId === 'series' && activePlayItem && selectedSeason) {
      const episodesRef = ref(db, `series/${activePlayItem.key}/seasons/${selectedSeason.key}/episodes`);
      const unsubscribe = onValue(episodesRef, (snapshot) => {
        const data = snapshot.val();
        const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
        setEpisodes(list);
        if (list.length > 0) {
          // Auto select first episode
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
  }, [mainCategoryId, activePlayItem, selectedSeason]);

  // Get localized category name
  const getCategoryTitle = () => {
    const foundSub = dbCategories.find(c => c.key === activeSub);
    if (foundSub) {
      return foundSub.name;
    }
    const foundMain = dbCategories.find(c => c.key === mainCategoryId);
    if (foundMain) {
      return foundMain.name;
    }
    switch (mainCategoryId) {
      case 'live': return '🔴 البث المباشر للقنوات';
      case 'series': return '🎬 عالم المسلسلات';
      case 'movies': return '🍿 عالم الأفلام السينمائية';
      case 'programs': return '📺 البرامج التلفزيونية';
      case 'anime': return '⚡ أقسام الأنمي والكرتون';
      case 'wrestling': return '💪 عروض المصارعة الحرة';
      default: return mainCategoryId;
    }
  };

  const startPlaying = (item: MediaItem) => {
    setActivePlayItem(item);
    if (mainCategoryId === 'series') {
      // Fetch seasons for this series
      const seasonsRef = ref(db, `series/${item.key}/seasons`);
      onValue(seasonsRef, (snapshot) => {
        const data = snapshot.val();
        const list = data ? Object.entries(data).map(([key, value]) => ({ key, ...value as any })) : [];
        setSeasons(list);
        if (list.length > 0) {
          // Auto-select first season
          setSelectedSeason(list[0]);
        } else {
          setSelectedSeason(null);
          // Fallback to series default link if no seasons
          const defaultUrl = item.high || item.medium || item.low || item.mobile || item.link || '';
          setCurrentStreamUrl(defaultUrl);
          setActiveEpisode(null);
        }
      });
    } else {
      // Auto select first available quality
      const defaultUrl = item.high || item.medium || item.low || item.mobile || item.link || '';
      setCurrentStreamUrl(defaultUrl);
    }
  };

  const playEpisode = (ep: any) => {
    setActiveEpisode(ep);
    const defaultUrl = ep.high || ep.medium || ep.low || ep.mobile || '';
    setCurrentStreamUrl(defaultUrl);
  };

  const closePlayer = () => {
    setActivePlayItem(null);
    setCurrentStreamUrl('');
    setSeasons([]);
    setSelectedSeason(null);
    setEpisodes([]);
    setActiveEpisode(null);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-blue-600 pb-36 relative overflow-hidden">
      
      {/* Decorative Blur Background Circles */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-cyan-600/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Bar */}
      <header className="fixed top-0 left-0 right-0 bg-gray-950/90 backdrop-blur-md border-b border-white/5 z-50 p-4 md:px-8 flex items-center justify-between h-[76px] transition-colors duration-300">
        <div className="flex items-center gap-4">
          <button 
            onClick={activePlayItem && mainCategoryId === 'live' ? closePlayer : onBack} 
            className="flex items-center justify-center p-2 rounded-xl bg-gray-900 border border-white/5 hover:border-blue-500/30 hover:bg-blue-600/10 text-gray-300 hover:text-blue-400 transition-all cursor-pointer"
          >
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <div>
            <span className="text-[10px] text-blue-500 font-bold tracking-wider uppercase block">الملكي نت TV</span>
            <h1 className="text-base sm:text-lg md:text-xl font-black bg-gradient-to-l from-white to-gray-300 bg-clip-text text-transparent truncate max-w-[200px] xs:max-w-xs sm:max-w-md">
              {mainCategoryId === 'live' && activePlayItem ? `البث المباشر • ${activePlayItem.name}` : getCategoryTitle()}
            </h1>
          </div>
        </div>
      </header>

      <div className="pt-[76px]">
        {mainCategoryId === 'live' && activePlayItem ? (
        /* DEDICATED CHANNELS PLAYER VIEW */
        <main className="max-w-7xl mx-auto p-4 md:p-8 relative z-10 animate-fade-in" dir="rtl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Right / Main Column: Advanced Cinematic Live Player */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              {/* Modern Cinematic Player Shell */}
              <div className="relative group">
                {/* Ambilight Ambient Backlight Aura */}
                <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600/30 to-indigo-600/30 rounded-[32px] blur-2xl opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                
                {/* Glassmorphic Video Wrapper */}
                <div className="relative bg-black rounded-[32px] overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(59,130,246,0.25)] aspect-video flex items-center justify-center">
                  {currentStreamUrl ? (
                    <video 
                      key={currentStreamUrl}
                      src={currentStreamUrl} 
                      controls 
                      autoPlay 
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-8">
                      <AlertCircle className="w-16 h-16 text-yellow-500 mb-4 animate-bounce" />
                      <p className="font-black text-lg text-white">رابط البث غير متوفر حالياً</p>
                      <p className="text-xs text-gray-500 mt-2">يرجى تجربة جودة أخرى أو التحقق من الاتصال بالإنترنت.</p>
                    </div>
                  )}

                  {/* Floating Pulsing LIVE Badge */}
                  <div className="absolute top-4 right-4 bg-red-600/90 backdrop-blur-md border border-red-500/30 text-white text-[11px] font-black px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg select-none">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                    </span>
                    مباشر LIVE
                  </div>

                  {/* Transparent Brand Watermark */}
                  <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/5 text-[10px] text-gray-300 font-extrabold tracking-wider select-none pointer-events-none">
                    الملكي نت TV • بث مباشر
                  </div>
                </div>
              </div>

              {/* Professional Alert & Report Button Section for channels only */}
              <div className="bg-gradient-to-r from-yellow-500/10 via-amber-500/5 to-yellow-500/10 border border-yellow-500/20 rounded-[24px] p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
                <div className="flex items-start gap-3 text-right">
                  <div className="p-2 bg-yellow-500/15 rounded-xl border border-yellow-500/20 text-yellow-500 mt-0.5 animate-pulse">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs sm:text-sm font-black text-amber-400">تنويه البث المباشر ⚠️</h5>
                    <p className="text-[11px] sm:text-xs text-gray-300 font-bold leading-relaxed mt-1">
                      يرجى الانتظار حتى يتم عرض البث المباشر.. إذا استمرت المشكلة يرجى إخبارنا عبر زر ابلاغ عن قناة لا تعمل..
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsReportModalOpen(true)}
                  className="px-5 py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black rounded-xl transition-all duration-300 shadow-lg shadow-red-600/15 flex items-center gap-2 cursor-pointer border border-red-500/30 whitespace-nowrap"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>ابلاغ عن قناة لا تعمل</span>
                </button>
              </div>

              {/* Streaming quality selector inside the page */}
              <div className="bg-gray-900/60 backdrop-blur-md border border-white/5 rounded-[24px] p-5 flex flex-col gap-4 shadow-inner">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Server className="w-5 h-5 text-blue-400 animate-pulse" />
                    <h4 className="text-sm font-black text-white">اختر جودة وخادم البث:</h4>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-black flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-xl border border-emerald-500/10">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                    البث مستقر وممتاز 📶
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {activePlayItem.high && (
                    <button 
                      onClick={() => setCurrentStreamUrl(activePlayItem.high || '')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 border ${currentStreamUrl === activePlayItem.high ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-600/30 border-red-500 scale-105' : 'bg-gray-950 border-white/5 text-gray-400 hover:text-white hover:bg-gray-900'}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      🔴 جودة عالية FHD
                    </button>
                  )}
                  {activePlayItem.medium && (
                    <button 
                      onClick={() => setCurrentStreamUrl(activePlayItem.medium || '')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 border ${currentStreamUrl === activePlayItem.medium ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-500/30 border-orange-400 scale-105' : 'bg-gray-950 border-white/5 text-gray-400 hover:text-white hover:bg-gray-900'}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      🟡 جودة متوسطة HD
                    </button>
                  )}
                  {activePlayItem.low && (
                    <button 
                      onClick={() => setCurrentStreamUrl(activePlayItem.low || '')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 border ${currentStreamUrl === activePlayItem.low ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg shadow-green-600/30 border-green-400 scale-105' : 'bg-gray-950 border-white/5 text-gray-400 hover:text-white hover:bg-gray-900'}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      🟢 جودة منخفضة SD
                    </button>
                  )}
                  {activePlayItem.mobile && (
                    <button 
                      onClick={() => setCurrentStreamUrl(activePlayItem.mobile || '')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 border ${currentStreamUrl === activePlayItem.mobile ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-600/30 border-blue-400 scale-105' : 'bg-gray-950 border-white/5 text-gray-400 hover:text-white hover:bg-gray-900'}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      📱 جودة الجوال 3G
                    </button>
                  )}
                  {activePlayItem.link && (
                    <button 
                      onClick={() => setCurrentStreamUrl(activePlayItem.link || '')}
                      className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 border ${currentStreamUrl === activePlayItem.link ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-indigo-600/30 border-indigo-400 scale-105' : 'bg-gray-950 border-white/5 text-gray-400 hover:text-white hover:bg-gray-900'}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-purple-500" />
                      🔗 خادم مخصص
                    </button>
                  )}
                </div>
              </div>

              {/* Channel Meta Information Card */}
              <div className="bg-gray-900/40 border border-white/5 rounded-[24px] p-6 flex flex-col gap-5 text-right">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gray-950 border border-white/10 rounded-2xl overflow-hidden flex items-center justify-center p-1.5 shadow-md">
                      <img src={getChannelImage(activePlayItem.name, activePlayItem.image || '')} alt={activePlayItem.name} className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl md:text-2xl font-black text-white">{activePlayItem.name}</h2>
                        <Sparkles className="w-5 h-5 text-blue-400 animate-pulse fill-blue-400/10" />
                      </div>
                      <p className="text-xs text-gray-400 font-bold mt-1">الملكي نت TV • قناة معتمدة وموثوقة للبث الحي</p>
                    </div>
                  </div>

                  {/* Simulated Live Viewers counter */}
                  <div className="flex items-center gap-2.5 bg-red-500/5 border border-red-500/10 px-4 py-2 rounded-2xl">
                    <div className="flex items-center gap-1 bg-red-600 px-2 py-0.5 rounded-lg text-[10px] font-black text-white">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                      نشط
                    </div>
                    <span className="text-xs font-black text-red-400 animate-pulse">
                      {((activePlayItem.name.charCodeAt(0) * 19) % 350) + 720} مشاهد متصل حالياً 🔥
                    </span>
                  </div>
                </div>

                {activePlayItem.description && (
                  <div>
                    <h4 className="text-xs font-black text-blue-400 mb-2.5 flex items-center gap-1.5">
                      <Info className="w-4 h-4" />
                      حول البث وتفاصيل القناة:
                    </h4>
                    <p className="text-sm text-gray-300 leading-relaxed font-bold">
                      {activePlayItem.description}
                    </p>
                  </div>
                )}
              </div>

            </div>

            {/* Left Column: Sidebar with other channels of the same classification */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-white/5 rounded-[24px] p-5 flex flex-col gap-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <MonitorPlay className="w-5 h-5 text-blue-400 animate-bounce" />
                    قنوات من نفس التصنيف:
                  </h3>
                  <span className="text-[10px] bg-blue-600/20 text-blue-400 border border-blue-500/30 px-3 py-1 rounded-full font-black">
                    {items.length} قنوات
                  </span>
                </div>

                {/* Sidebar Scrollable Channels List */}
                <div className="flex flex-col gap-2.5 max-h-[550px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
                  {items.map((ch) => {
                    const isCurrent = ch.key === activePlayItem.key;
                    return (
                      <div
                        key={ch.key}
                        onClick={() => {
                          if (!isCurrent) startPlaying(ch);
                        }}
                        className={`p-3 rounded-2xl border transition-all duration-300 flex items-center justify-between cursor-pointer group/item ${
                          isCurrent
                            ? 'bg-gradient-to-r from-blue-950/50 to-blue-600/10 border-blue-500/50 shadow-lg'
                            : 'bg-gray-950/40 border-white/5 hover:border-blue-500/30 hover:bg-gray-900/60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-950 border border-white/10 rounded-xl overflow-hidden p-0.5 flex items-center justify-center relative shadow-sm">
                            <img src={getChannelImage(ch.name, ch.image || '')} alt={ch.name} className="w-full h-full object-cover rounded-lg group-hover/item:scale-110 transition-transform duration-300" referrerPolicy="no-referrer" />
                            {isCurrent && (
                              <div className="absolute inset-0 bg-blue-600/35 flex items-center justify-center">
                                <Play className="w-4 h-4 fill-white text-white animate-pulse" />
                              </div>
                            )}
                          </div>
                          <div>
                            <h4 className={`text-xs font-black transition-colors ${isCurrent ? 'text-blue-400' : 'text-gray-200 group-hover/item:text-blue-400'}`}>
                              {ch.name}
                            </h4>
                            <p className="text-[10px] text-gray-500 font-bold mt-1.5">بث مباشر متواصل 🔴</p>
                          </div>
                        </div>

                        {isCurrent ? (
                          <div className="flex items-center gap-1.5 pl-1">
                            <span className="text-[10px] text-blue-400 font-extrabold">المشاهدة الآن</span>
                            {/* Animated Equalizer Wave */}
                            <div className="flex items-end gap-[2px] h-3">
                              <div className="w-[2px] bg-blue-400 rounded-full animate-[pulse_0.8s_infinite_100ms] h-3" />
                              <div className="w-[2px] bg-blue-400 rounded-full animate-[pulse_0.8s_infinite_300ms] h-2" />
                              <div className="w-[2px] bg-blue-400 rounded-full animate-[pulse_0.8s_infinite_500ms] h-3.5" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-lg bg-gray-900 border border-white/5 flex items-center justify-center group-hover/item:bg-blue-600 group-hover/item:border-blue-500 group-hover/item:text-white text-gray-400 transition-all duration-300">
                            <Play className="w-3 h-3 fill-current" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        </main>
      ) : (
        /* STANDARD CATEGORY GRID VIEW */
        <main className="max-w-7xl mx-auto p-4 md:p-8 relative z-10">
          
          {/* Subcategories Selector Tabs (for Live, Series, Movies) */}
          {['live', 'series', 'movies'].includes(mainCategoryId) && (
            <div className="mb-6 flex gap-2 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent" dir="rtl">
              {subcategoriesToRender.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setActiveSub(sub.id)}
                  className={`px-3.5 py-2 rounded-xl font-extrabold text-[11px] xs:text-xs whitespace-nowrap transition-all duration-300 cursor-pointer border ${
                    activeSub === sub.id 
                      ? 'bg-[#FF5733] text-white border-[#FF5733] shadow-md scale-105' 
                      : 'bg-gray-900 text-gray-400 border-white/5 hover:text-white'
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          )}

          {/* Dynamic Items Grid with Animation */}
          {loading ? (
            <div className="flex flex-col items-center justify-center h-80 gap-4">
              <div className="w-12 h-12 border-4 border-[#FF5733] border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-400 font-bold animate-pulse">جاري تحميل المحتوى من قاعدة البيانات...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-80 bg-gray-900/40 rounded-[32px] border border-white/5 p-8 text-center">
              <AlertCircle className="w-16 h-16 text-gray-600 mb-4 animate-bounce" />
              <h3 className="text-xl font-bold text-gray-300 mb-2">لا يوجد محتوى متوفر حالياً</h3>
              <p className="text-gray-500 text-sm max-w-sm">قم بإضافة وتعديل المحتوى بكل سهولة من لوحة تحكم الأدمن لتظهر البيانات هنا في ثوانٍ معدودة.</p>
            </div>
          ) : categoryId === 'live' ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 py-6"
              id="buttons-list"
              dir="rtl"
            >
              {items.map((item, index) => {
                const imgUrl = getChannelImage(item.name, item.image || '');
                return (
                  <motion.button 
                    key={item.key}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.02 }}
                    onClick={() => startPlaying(item)}
                    className="rounded-2xl bg-gradient-to-b from-slate-900/95 to-slate-950 border border-white/5 hover:border-[#FF5733]/60 p-4 w-full h-36 sm:h-44 hover:scale-[1.05] active:scale-95 transition-all duration-300 shadow-[0_4px_15px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(255,87,51,0.25)] cursor-pointer flex flex-col items-center justify-center relative overflow-hidden group select-none text-right"
                    style={{ fontFamily: '"Airarabia", Sans-serif' }}
                  >
                    {/* Live indicator pulsing dot in the top corner */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-red-600/10 border border-red-500/20 px-1.5 py-0.5 rounded-md scale-90">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                      </span>
                      <span className="text-[7px] sm:text-[9px] font-black text-red-400">مباشر</span>
                    </div>

                    {/* Image frame */}
                    <div className="w-14 h-14 sm:w-20 sm:h-20 bg-gray-950/80 border border-white/5 rounded-xl overflow-hidden mt-2 mb-2 mx-auto flex items-center justify-center p-1 group-hover:scale-105 transition-transform duration-300">
                      <img 
                        src={imgUrl} 
                        alt={item.name} 
                        className="w-full h-full object-cover rounded-lg" 
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Channel name */}
                    <h2 className="text-center text-[10px] sm:text-xs md:text-sm text-gray-200 group-hover:text-[#FF5733] font-extrabold px-1 line-clamp-1 w-full uppercase transition-colors">
                      {item.name}
                    </h2>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 xs:gap-4"
            >
              {items.map((item, index) => (
                <motion.div 
                  key={item.key}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  onClick={() => startPlaying(item)}
                  className="group bg-gray-900/40 hover:bg-gray-900 rounded-2xl p-2 border border-white/5 hover:border-[#FF5733]/30 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between select-none"
                >
                  <div className="relative overflow-hidden rounded-xl mb-2 shadow-md aspect-video bg-gray-950 flex items-center justify-center">
                    {item.image ? (
                      <img 
                        src={item.image || undefined} 
                        alt={item.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <MonitorPlay className="w-8 h-8 text-gray-800" />
                    )}
                    
                    {/* Play badge on hover */}
                    <div className="absolute inset-0 bg-[#FF5733]/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
                      <div className="p-2.5 bg-[#FF5733] text-white rounded-full shadow-md scale-75 group-hover:scale-100 transition-all duration-300">
                        <Play className="w-4 h-4 fill-current" />
                      </div>
                    </div>
                  </div>

                  <div className="px-1 text-center sm:text-right">
                    <h3 className="font-extrabold text-xs text-gray-200 group-hover:text-[#FF5733] line-clamp-1 transition-colors duration-300">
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
            </motion.div>
          )}
        </main>
      )}
      </div>

      {/* Premium Video Player Pop-up Dialog */}
      <AnimatePresence>
        {activePlayItem && categoryId !== 'live' && (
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
                    {categoryId === 'series' && activeEpisode ? `${activePlayItem.name} • ${activeEpisode.name}` : activePlayItem.name}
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
                    const targetMedia = (categoryId === 'series' && activeEpisode) ? activeEpisode : activePlayItem;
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
                      </>
                    );
                  })()}

                  {/* Series Seasons & Episodes selection UI */}
                  {categoryId === 'series' && (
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
                    const targetMedia = (categoryId === 'series' && activeEpisode) ? activeEpisode : activePlayItem;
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
                        src={activePlayItem.image || undefined} 
                        alt={activePlayItem.name} 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-800">
                        <Tv className="w-12 h-12 sm:w-16 sm:h-16" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent opacity-85" />
                    
                    {/* Floating Info badge */}
                    <div className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 left-2 sm:left-4 flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 sm:py-1 bg-blue-600/90 text-white text-[9px] sm:text-[11px] font-black rounded backdrop-blur-sm shadow-md">
                        {categoryId === 'series' ? '🎥 مسلسل' : categoryId === 'live' ? '📺 بث مباشر' : '🍿 فيلم'}
                      </span>
                      {activePlayItem.year && (
                        <span className="px-2 py-0.5 sm:py-1 bg-gray-900/90 border border-white/10 text-amber-400 text-[9px] sm:text-[11px] font-black rounded backdrop-blur-sm shadow-md flex items-center gap-0.5 sm:gap-1">
                          <Calendar className="w-2.5 h-2.5" />
                          {activePlayItem.year}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title and details */}
                  <div>
                    <h4 className="text-sm sm:text-base md:text-lg font-black text-white mb-1.5">{activePlayItem.name}</h4>
                    <div className="flex flex-wrap gap-1.5 text-[10px] sm:text-xs text-gray-400 font-bold">
                      {activePlayItem.category && (
                        <span className="px-2 py-0.5 bg-gray-800/80 rounded border border-white/5">
                          التصنيف: {activePlayItem.category}
                        </span>
                      )}
                      {activePlayItem.year && (
                        <span className="px-2 py-0.5 bg-gray-800/80 rounded border border-white/5 flex items-center gap-1 text-amber-400">
                          <Calendar className="w-3 h-3" />
                          سنة الإنتاج: {activePlayItem.year}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Description story */}
                  {activePlayItem.description && (
                    <div className="border-t border-white/5 pt-3">
                      <h5 className="text-[10px] sm:text-xs font-black text-blue-400 mb-1.5 flex items-center gap-1 justify-end">
                        <Sparkles className="w-3 h-3" />
                        قصة وتفاصيل العرض:
                      </h5>
                      <p className="text-[11px] sm:text-xs text-gray-300 leading-relaxed font-bold max-h-32 sm:max-h-48 overflow-y-auto scrollbar-thin pl-1">
                        {activePlayItem.description}
                      </p>
                    </div>
                  )}

                  {/* Rating System */}
                  <RatingSystem 
                    itemKey={activePlayItem.key} 
                    category={categoryId} 
                    itemName={activePlayItem.name} 
                  />

                  {/* Streaming note */}
                  <div className="mt-auto p-3 bg-blue-600/5 rounded-xl border border-blue-500/10 text-[10px] sm:text-xs text-gray-400 font-medium leading-relaxed">
                    <span className="text-blue-400 font-bold block mb-0.5">💡 تجربة مشاهدة فاخرة:</span>
                    للحصول على جودة بث ممتازة وتفادي التقطيع، يرجى اختيار الجودة المتوافقة مع سرعة اتصال الإنترنت لديك.
                  </div>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ChannelReportModal 
        isOpen={isReportModalOpen} 
        onClose={() => setIsReportModalOpen(false)} 
        channelName={activePlayItem?.name || ''} 
        streamUrl={currentStreamUrl} 
      />
    </div>
  );
}
