import { Show, LiveChannel, RamadanRecipe, RadioStation } from './types';

export const HERO_SLIDES: Show[] = [
  {
    id: 'hero-1',
    title: 'حياة قلبي',
    type: 'مسلسل',
    category: 'رومانسي / دراما',
    year: 2025,
    rating: 9.7,
    image: 'https://public.readdy.ai/ai/img_res/f1a1e80595eefb106d0f5a788079c805.jpg',
    description: 'سيتا تقوم عائلتها بعد حبها الشديد لـ راكيش ما هي التضحيات التي ستقدمها ؟ تتابع الأحداث في إطار درامي رومانسي رائع مع صراعات عائلية وقصة حب ملهمة.',
    episodesCount: 120
  },
  {
    id: 'hero-2',
    title: 'المحارب',
    type: 'فيلم',
    category: 'أكشن / دراما',
    year: 2025,
    rating: 9.2,
    image: 'https://content.weyyak.com/ca212265-a4fb-46ab-8dfc-da2be86c5866/1d1f9cab-532f-45c7-9599-d552203cd5b4/details-background?c=16577',
    description: 'قصة بطولة وتضحية في مواجهة أقوى الأعداء. يدافع المحارب الباسل عن أرضه وعائلته مستخدماً كل مهاراته الحربية وعزيمته التي لا تلين.'
  },
  {
    id: 'hero-3',
    title: 'سر الماضي',
    type: 'مسلسل',
    category: 'غموض / تشويق',
    year: 2025,
    rating: 9.4,
    image: 'https://public.readdy.ai/ai/img_res/924a8330e533f82265a6fc5214a12d54.jpg',
    description: 'أسرار عائلية غامضة تظهر فجأة بعد سنوات طويلة من الاختفاء والهدوء المزيف، مما يقلب حياة الجميع رأساً على عقب في قالب مليء بالإثارة والغموض.',
    episodesCount: 30
  },
  {
    id: 'hero-4',
    title: 'حب لا ينتهي',
    type: 'فيلم',
    category: 'رومانسي / دراما',
    year: 2024,
    rating: 8.9,
    image: 'https://public.readdy.ai/ai/img_res/0d180c5d98655cda8df9930cb17e323a.jpg',
    description: 'قصة حب أسطورية تتحدى الزمن وكل الصعاب والعقبات الاجتماعية التي تقف أمام العاشقين، في رحلة ملحمية تثبت قوة المشاعر الصادقة.'
  },
  {
    id: 'hero-5',
    title: 'ليالي الشرق',
    type: 'مسلسل',
    category: 'تاريخي / فنتازيا',
    year: 2024,
    rating: 9.1,
    image: 'https://public.readdy.ai/ai/img_res/a7fbeec12bd229a29a929f4f151403f1.jpg',
    description: 'أساطير وحكايات من تراث الشرق العريق، يمتزج فيها السحر بالواقع والبطولة بالمؤامرات السياسية داخل القصور التاريخية القديمة.',
    episodesCount: 45
  },
  {
    id: 'hero-6',
    title: '3 إيديوتس (المعتوهون الثلاثة)',
    type: 'فيلم',
    category: 'كوميدي / إنساني',
    year: 2009,
    rating: 9.3,
    image: 'https://public.readdy.ai/ai/img_res/2a17c11ae39e10a38b77582a4706613c.jpg',
    description: 'كوميديا جامعية شهيرة تقدم رسائل إنسانية عميقة حول التعليم، الشغف، والصداقة الحقيقية التي تتخطى كافة الفوارق الاجتماعية.'
  }
];

export const FEATURED_SHOWS: Show[] = [
  {
    id: 'featured-1',
    title: 'نور الحياة',
    type: 'مسلسل',
    category: 'دراما',
    year: 2025,
    tag: 'جديد',
    rating: 9.2,
    image: 'https://public.readdy.ai/ai/img_res/90ba323f7bd152246ab776022acaad17.jpg',
    description: 'رحلة كفاح شابة تسعى لنشر الأمل وتغيير واقعها الصعب ومساعدة أهل قريتها وسط تحديات وعراقيل اجتماعية واقتصادية جمة.',
    episodesCount: 30
  },
  {
    id: 'featured-2',
    title: 'قصة حب',
    type: 'مسلسل',
    category: 'دراما',
    year: 2025,
    tag: 'دراما',
    rating: 8.8,
    image: 'https://public.readdy.ai/ai/img_res/2421b638d12eefeaa0dbea0d4b24f67a.jpg',
    description: 'رواية رومانسية كلاسيكية بأسلوب معاصر تحكي عن صراع العقل والعاطفة بين شريكين من خلفيات ثقافية ومادية مختلفة تماماً.',
    episodesCount: 24
  },
  {
    id: 'featured-3',
    title: 'الوعد',
    type: 'مسلسل',
    category: 'رومانسي',
    year: 2024,
    tag: 'رومانسي',
    rating: 9.0,
    image: 'https://public.readdy.ai/ai/img_res/2b496217a926548f74be86e10a4a5c65.jpg',
    description: 'عهد قطعته عائلتان قديماً يربط بين جيلين في سلسلة من الأسرار، الحب الصادق، والولاء المطلق الذي يواجه أصعب الاختبارات.',
    episodesCount: 60
  },
  {
    id: 'featured-4',
    title: 'سر الماضي',
    type: 'مسلسل',
    category: 'غموض',
    year: 2025,
    tag: 'غموض',
    rating: 9.4,
    image: 'https://public.readdy.ai/ai/img_res/924a8330e533f82265a6fc5214a12d54.jpg',
    description: 'أسرار عائلية قديمة تطفو على السطح لتهدد استقرار عائلة عريقة وتكشف الستار عن لغز جريمة غامضة حدثت قبل عشرين عاماً.',
    episodesCount: 30
  },
  {
    id: 'featured-5',
    title: 'ليالي الشرق',
    type: 'مسلسل',
    category: 'تاريخي',
    year: 2024,
    tag: 'تاريخي',
    rating: 9.1,
    image: 'https://public.readdy.ai/ai/img_res/a7fbeec12bd229a29a929f4f151403f1.jpg',
    description: 'مغامرة تاريخية تحكي قصص الفرسان، الحب، والشهامة في مطلع القرن الماضي مع تفاصيل مذهلة وموسيقى تصويرية تراثية ساحرة.',
    episodesCount: 45
  }
];

export const POPULAR_SHOWS: Show[] = [
  {
    id: 'popular-1',
    title: 'أميرة القلوب',
    type: 'مسلسل',
    category: 'رومانسي',
    year: 2024,
    rating: 9.8,
    image: 'https://public.readdy.ai/ai/img_res/204daa0a1b2ab3ffb52813fcef88998a.jpg',
    description: 'مسلسل رومانسي كلاسيكي حاز على أعلى نسب المشاهدة في الوطن العربي، يحكي قصة فتاة طيبة القلب تأسر بلطفها قلوب الجميع.',
    episodesCount: 90
  },
  {
    id: 'popular-2',
    title: 'رجل الأعمال',
    type: 'مسلسل',
    category: 'دراما',
    year: 2025,
    rating: 9.5,
    image: 'https://public.readdy.ai/ai/img_res/ef73d6f5efb5c99e1d1dd9fb97169fb0.jpg',
    description: 'إمبراطور تجاري تلاحقه المشاكل من كل صوب، يحاول إنقاذ ثروته العائلية وعلاقاته الشخصية من الانهيار والضياع.',
    episodesCount: 32
  },
  {
    id: 'popular-3',
    title: 'قصة عشق',
    type: 'مسلسل',
    category: 'رومانسي',
    year: 2025,
    rating: 9.3,
    image: 'https://public.readdy.ai/ai/img_res/3241ff4578e8139939b5c817470a4a64.jpg',
    description: 'دراما رومانسية مشوقة تكشف عن عمق الحب الحقيقي الذي يواجه العواصف والمؤامرات المحاكة لإفشاله.',
    episodesCount: 40
  },
  {
    id: 'popular-4',
    title: 'سيدة القصر',
    type: 'مسلسل',
    category: 'دراما',
    year: 2025,
    rating: 9.1,
    image: 'https://public.readdy.ai/ai/img_res/a9a446104b6de0aa06df6a452e35bcd1.jpg',
    description: 'صراع القوة والنفوذ داخل قصر عتيق، حيث تتحكم سيدة القصر بجميع الخيوط حتى تخرج الأمور فجأة عن سيطرتها.',
    episodesCount: 30
  },
  {
    id: 'popular-5',
    title: 'فارس الشرق',
    type: 'مسلسل',
    category: 'مغامرة',
    year: 2024,
    rating: 8.9,
    image: 'https://public.readdy.ai/ai/img_res/c6cac5d9068982b357ecdf5c717e0201.jpg',
    description: 'رحلة مشوقة لفارس نبيل يسعى لإرساء السلام في ربوع الشرق ومواجهة قوى الظلام والفساد دفاعاً عن الضعفاء.',
    episodesCount: 50
  }
];

export const RAMADAN_SHOWS: Show[] = [
  {
    id: 'ramadan-1',
    title: 'ليالي رمضان',
    type: 'مسلسل',
    category: 'دراما اجتماعية',
    year: 2026,
    tag: 'جديد',
    rating: 9.6,
    image: 'https://public.readdy.ai/ai/img_res/4324de71114b4b1661233de3ceb1fcb3.jpg',
    description: 'يرصد المسلسل تفاصيل الحياة الرمضانية في حارة شعبية عريقة، مسلطاً الضوء على أواصر المحبة والتراحم والتكافل الاجتماعي.',
    episodesCount: 30
  },
  {
    id: 'ramadan-2',
    title: 'باب الحارة',
    type: 'مسلسل',
    category: 'تاريخي',
    year: 2025,
    rating: 9.3,
    image: 'https://public.readdy.ai/ai/img_res/c5429de6abcb493d792b12f46f9dde18.jpg',
    description: 'الدراما الشامية العريقة تعود من جديد لتستعرض قيم الشهامة والوطنية والنضال ضد المستعمر مع تفاصيل شيقة وجديدة كلياً.',
    episodesCount: 30
  },
  {
    id: 'ramadan-3',
    title: 'حكايات الشهر الكريم',
    type: 'مسلسل',
    category: 'ديني',
    year: 2025,
    rating: 9.5,
    image: 'https://public.readdy.ai/ai/img_res/6fb0938f1344ec53bd6d4d0edcb56e30.jpg',
    description: 'برنامج ومسلسل قصصي يستعرض عبراً ومواقف من التاريخ الإسلامي بأسلوب سينمائي رائع يناسب جميع أفراد العائلة.',
    episodesCount: 30
  },
  {
    id: 'ramadan-4',
    title: 'كوميديا رمضان',
    type: 'مسلسل',
    category: 'كوميدي',
    year: 2026,
    rating: 9.0,
    image: 'https://public.readdy.ai/ai/img_res/c13bfb8184a092da7321de3c6d25f7b0.jpg',
    description: 'اسكتشات ومواقف كوميدية يومية تلامس قلوب المشاهدين وتزرع البهجة والابتسامة بعد ساعة الإفطار.',
    episodesCount: 30
  },
  {
    id: 'ramadan-5',
    title: 'صراع القلوب',
    type: 'مسلسل',
    category: 'دراما',
    year: 2025,
    rating: 9.2,
    image: 'https://public.readdy.ai/ai/img_res/6252ce98706bd3dfed09d126e23a985b.jpg',
    description: 'دراما عائلية قوية ومثيرة تتناول الفوارق الفكرية بين الأجيال وعقبات الحب والترابط الأسري في العصر الحديث.',
    episodesCount: 30
  }
];

export const GULF_SHOWS: Show[] = [
  {
    id: 'gulf-1',
    title: 'عطر الماضي',
    type: 'مسلسل',
    category: 'دراما خليجية',
    year: 2025,
    rating: 9.3,
    image: 'https://public.readdy.ai/ai/img_res/4fc0adc50dbb65c00dfc16e8f6273636.jpg',
    description: 'قصة دافئة تستحضر ذكريات الخليج القديمة وعبق الماضي الجميل من خلال حكاية صياد يكافح لأجل تأمين مستقبل بناته السبعة.',
    episodesCount: 30
  },
  {
    id: 'gulf-2',
    title: 'بنات الرياض',
    type: 'مسلسل',
    category: 'اجتماعي',
    year: 2025,
    rating: 9.0,
    image: 'https://public.readdy.ai/ai/img_res/39548a288cce2cab60f0599287a16a11.jpg',
    description: 'دراما معاصرة تسلط الضوء على تطلعات وطموحات فتيات رياضيات يرسمن ملامح مستقبلهن المهني والشخصي بثقة وفخر.',
    episodesCount: 30
  },
  {
    id: 'gulf-3',
    title: 'بيت العائلة',
    type: 'مسلسل',
    category: 'عائلي',
    year: 2025,
    rating: 9.4,
    image: 'https://public.readdy.ai/ai/img_res/e9b52bc272b40dcee7e0554e1978d276.jpg',
    description: 'في جو عائلي يسوده الحب والمواقف اليومية الطريفة، يجتمع الإخوة وأبناؤهم في بيت الجد لتأصيل صلة الرحم.',
    episodesCount: 30
  },
  {
    id: 'gulf-4',
    title: 'صراع الأعمال',
    type: 'مسلسل',
    category: 'دراما',
    year: 2025,
    rating: 8.8,
    image: 'https://public.readdy.ai/ai/img_res/83593e978829b0669177ce362316f9fc.jpg',
    description: 'صراعات تجارية ونفوذ عائلي كبير يعصف بشركة استثمارية كبرى في الرياض، وكيف تحسم الأمور في النهاية.',
    episodesCount: 28
  },
  {
    id: 'gulf-5',
    title: 'شباب البومب',
    type: 'مسلسل',
    category: 'كوميدي',
    year: 2025,
    rating: 9.5,
    image: 'https://public.readdy.ai/ai/img_res/9b91ee04c2e0de1c22e8d45f5c4194f7.jpg',
    description: 'الكوميديا الشبابية الأقوى والمستمرة في طرح قضايا ومغامرات يومية طريفة تهم فئة الشباب بأسلوب فكاهي ممتع.',
    episodesCount: 30
  }
];

export const BOLLYWOOD_SHOWS: Show[] = [
  {
    id: 'bollywood-1',
    title: 'حب لا ينتهي',
    type: 'فيلم',
    category: 'رومانسي',
    year: 2024,
    rating: 8.9,
    image: 'https://public.readdy.ai/ai/img_res/0d180c5d98655cda8df9930cb17e323a.jpg',
    description: 'قصة حب شاعرية وعميقة تجمع قلبي شاب وفتاة رغم البعد والظروف الصعبة لتأكيد خلود العشق الصادق.',
    showBadge: true,
    badgeText: 'مترجم',
    badgeColor: 'blue'
  },
  {
    id: 'bollywood-2',
    title: 'المحارب',
    type: 'فيلم',
    category: 'أكشن',
    year: 2025,
    rating: 9.2,
    image: 'https://public.readdy.ai/ai/img_res/7ce78eab6867353bbb20d0b633be6b62.jpg',
    description: 'ملحمة من الأكشن والقتال والفروسية يواجه فيها البطل أقوى العصابات الإجرامية لتطهير قريته واستعادة العدالة.',
    showBadge: true,
    badgeText: 'مدبلج',
    badgeColor: 'rose'
  },
  {
    id: 'bollywood-3',
    title: 'العائلة الكبيرة',
    type: 'فيلم',
    category: 'دراما',
    year: 2024,
    rating: 8.7,
    image: 'https://public.readdy.ai/ai/img_res/25d050232fe14c81d7880ec94a060968.jpg',
    description: 'رواية اجتماعية دافئة وغنية بالتفاصيل والأغاني الشهيرة تدور حول الترابط الأسري والاحترام بين الأجيال.'
  },
  {
    id: 'bollywood-4',
    title: '3 إيديوتس (المعتوهون الثلاثة)',
    type: 'فيلم',
    category: 'كوميدي',
    year: 2009,
    rating: 9.5,
    image: 'https://public.readdy.ai/ai/img_res/2a17c11ae39e10a38b77582a4706613c.jpg',
    description: 'رحلة كوميدية فلسفية مذهلة لثلاثة أصدقاء يدرسون الهندسة ويتمردون على الأسلوب التقليدي للحفظ والتلقين.'
  },
  {
    id: 'bollywood-5',
    title: 'بادماوات',
    type: 'فيلم',
    category: 'تاريخي',
    year: 2018,
    rating: 9.0,
    image: 'https://public.readdy.ai/ai/img_res/7920499c8bd391165a19a5f9d45f8851.jpg',
    description: 'ملحمة تاريخية هندية مبهرة تحكي قصة الملكة الشجاعة وحصار قلعتها التاريخية بأزياء وتصاميم وديكورات تفوق الخيال.'
  }
];

export const TURKISH_SHOWS: Show[] = [
  {
    id: 'turkish-1',
    title: 'المؤسس عثمان',
    type: 'مسلسل',
    category: 'دراما تركية / تاريخي / أكشن',
    year: 2025,
    rating: 9.7,
    image: 'https://public.readdy.ai/ai/img_res/a7fbeec12bd229a29a929f4f151403f1.jpg',
    description: 'يسعى عثمان بن أرطغرل لتأسيس دولة قوية ومستقلة، متغلباً على الصعاب الداخلية والمؤامرات الخارجية في ملحمة تاريخية مشوقة.',
    episodesCount: 160,
    showBadge: true,
    badgeText: 'مدبلج',
    badgeColor: 'amber'
  },
  {
    id: 'turkish-2',
    title: 'شراب التوت البري',
    type: 'مسلسل',
    category: 'دراما تركية / رومانسي',
    year: 2025,
    rating: 9.3,
    image: 'https://public.readdy.ai/ai/img_res/2421b638d12eefeaa0dbea0d4b24f67a.jpg',
    description: 'قصة حب تجمع بين شابين من عائلتين تختلفان تماماً في الفكر والتقاليد، مما يثير صراعات ونقاشات عائلية عميقة ومؤثرة.',
    episodesCount: 65,
    showBadge: true,
    badgeText: 'مترجم',
    badgeColor: 'emerald'
  },
  {
    id: 'turkish-3',
    title: 'حب للإيجار',
    type: 'مسلسل',
    category: 'دراما تركية / رومانسي / كوميدي',
    year: 2024,
    rating: 9.1,
    image: 'https://public.readdy.ai/ai/img_res/f1a1e80595eefb106d0f5a788079c805.jpg',
    description: 'قصة فتاة بسيطة تقع في حب رجل أعمال وسيم بعد أن وافقت على لعبة حب مدفوعة الأجر لتسديد ديون عائلتها وتغيير حياتها.',
    episodesCount: 69
  },
  {
    id: 'turkish-4',
    title: 'القضاء',
    type: 'مسلسل',
    category: 'دراما تركية / جريمة / تشويق',
    year: 2024,
    rating: 9.4,
    image: 'https://public.readdy.ai/ai/img_res/924a8330e533f82265a6fc5214a12d54.jpg',
    description: 'محامي دفاع ونائب عام يتقاطع طريقهما في قضية قتل غامضة، ليكتشفا أسراراً عائلية تهز حياة الجميع وتضعهما أمام خيارات صعبة.',
    episodesCount: 95
  }
];

export const LIVE_CHANNELS: LiveChannel[] = [
  {
    id: 'live-1',
    title: 'قناة الأخبار',
    description: 'أحدث الأخبار العربية والعالمية على مدار الساعة وتغطيات حية ومباشرة للأحداث الدولية الكبرى.',
    image: 'https://public.readdy.ai/ai/img_res/3180238ec265ea9c799bf5a806c35465.jpg',
    isLive: true,
    viewersCount: '12.4K',
    streamUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', // Simulated live stream
    programGuide: [
      { time: '12:00', title: 'حصاد الأخبار والتحليلات' },
      { time: '13:30', title: 'حديث العاصمة وتغطيات حرة' },
      { time: '15:00', title: 'نشرة الاقتصاد والأعمال الدولية' }
    ]
  },
  {
    id: 'live-2',
    title: 'قناة الرياضة',
    description: 'تغطية حية ومباشرة لأهم مباريات الدوري العربي والبطولات القارية والاستوديوهات التحليلية المميزة.',
    image: 'https://public.readdy.ai/ai/img_res/41bd0677f535a03dfc769641f8be563c.jpg',
    isLive: true,
    viewersCount: '45.8K',
    streamUrl: 'https://www.youtube.com/embed/5Peo-ivmupE',
    programGuide: [
      { time: '14:00', title: 'أهداف الأسبوع وملخصات سريعة' },
      { time: '16:00', title: 'استوديو الإفطار والتحضير للمباراة' },
      { time: '18:30', title: 'بث حي: مباراة القمة والنهائيات الكبرى' }
    ]
  },
  {
    id: 'live-3',
    title: 'قناة الطبخ العربي',
    description: 'أشهى المأكولات والوصفات العربية والغربية، وطرق تحضير سفر الإفطار الرمضانية بلمسات عصرية.',
    image: 'https://public.readdy.ai/ai/img_res/832e8ae13792125ba149cff45ae74bd7.jpg',
    isLive: true,
    viewersCount: '5.2K',
    streamUrl: 'https://www.youtube.com/embed/p1uGzNl81i0',
    programGuide: [
      { time: '11:00', title: 'معجنات وحلويات الصباح الرمضاني' },
      { time: '13:00', title: 'مائدة اليوم: صنف رئيسي ومقبلات مذهلة' },
      { time: '16:30', title: 'عصائر منعشة وسمبوسة على أصولها' }
    ]
  },
  {
    id: 'live-4',
    title: 'قناة الإيمان والقرآن',
    description: 'برامج دينية وتلاوات عطرة ومواعظ دينية تفيد المسلم في دينه ودنياه على مدار الساعة.',
    image: 'https://public.readdy.ai/ai/img_res/6ae2b1fab57ddc0a2fcc089d6e0f6de6.jpg',
    isLive: true,
    viewersCount: '18.9K',
    streamUrl: 'https://www.youtube.com/embed/uSgY941o_L0',
    programGuide: [
      { time: '12:00', title: 'تلاوات خاشعة من الحرم المكي الشريف' },
      { time: '13:30', title: 'برنامج فتاوى رمضانية مستعجلة' },
      { time: '15:00', title: 'قصص الأنبياء والدروس المستفادة' }
    ]
  }
];

export const RAMADAN_RECIPES: RamadanRecipe[] = [
  {
    id: 'recipe-1',
    title: 'حلويات رمضانية تقليدية (القطايف باللوز والقشطة)',
    description: 'طريقة تحضير أشهى الحلويات الرمضانية التقليدية والقطايف المقرمشة بطرق سهلة ومكونات بسيطة متوفرة في كل منزل.',
    image: 'https://public.readdy.ai/ai/img_res/12ae29b4f56bcc6a0531ff83b04fad39.jpg',
    time: '30 دقيقة',
    ingredients: [
      '2 كوب طحين أبيض ممتاز',
      'نصف كوب سميد ناعم',
      '3 ملاعق كبيرة سكر',
      'ملعقة صغيرة خميرة فورية و بيكنج بودر',
      '2 كوب ونصف ماء دافئ',
      'للحشو: قشطة بلدية أو مكسرات مطحونة مع قليل من ماء الورد',
      'للتزيين: فستق حلبي مطحون وشيرة (قطر) دافئة'
    ],
    steps: [
      'في خلاط كهربائي، اخلط الطحين والسميد والسكر والخميرة والبيكنج بودر والماء الدافئ حتى تحصل على خليط متجانس وسلس.',
      'اترك الخليط يرتاح مغطى لمدة 15 إلى 20 دقيقة حتى تظهر فقاعات على سطحه.',
      'سخن مقلاة غير لاصقة على نار متوسطة واسكب مقدار مغرفة صغيرة لتشكيل أقراص القطايف.',
      'انتظر حتى يجف السطح تماماً وتتشكل الثقوب المميزة، ثم ارفعها وضعها على قماش نظيف لتبرد.',
      'احش الأقراص بالقشطة أو اللوز والمكسرات، وأغلقها بإحكام من الأطراف.',
      'اقلها في زيت ساخن حتى تصبح ذهبية ومقرمشة، أو اشوها بالفرن بقليل من الزبدة، ثم اسكب القطر البارد وزينها بالفستق الحلبي.'
    ]
  },
  {
    id: 'recipe-2',
    title: 'أطباق رئيسية للإفطار (الكبسة السعودية الفاخرة بالدجاج)',
    description: 'وصفات غنية ومتنوعة لأشهى الأطباق الرئيسية والمكابيس الفاخرة لتزيين مائدة الإفطار وإبهار ضيوفك.',
    image: 'https://public.readdy.ai/ai/img_res/cca9a31307943781a88be5d95b56a6de.jpg',
    time: '45 دقيقة',
    ingredients: [
      '1 دجاجة كاملة مقطعة نصفين ومغسولة جيداً',
      '3 أكواب أرز بسمتي طويل الحبة منقوع ومصفى',
      '2 حبة بصل مفروم ناعم وحبتين طماطم معصورة',
      'بهارات الكبسة (لومي، هيل، قرفة، قرنفل، ورق غار، كزبرة، كمون)',
      '3 ملاعق زيت نباتي أو سمنة برية',
      'مكسرات محمصة (لوز، زبيب، صنوبر) للتزيين'
    ],
    steps: [
      'في قدر كبير، سخن الزيت أو السمن وأضف البصل المفروم والبهارات الصحيحة وقلبها حتى يذبل البصل وتتصاعد الرائحة العطرة.',
      'أضف قطع الدجاج وقلبها حتى يتغير لونها للذهبي، ثم أضف عصير الطماطم وصلصة الطماطم والملح والبهارات المطحونة.',
      'اغمر الدجاج بالماء المغلي واتركه يغلي على نار متوسطة لمدة 30 دقيقة حتى ينضج تماماً.',
      'ارفع الدجاج وضعه في صينية مدهونة بالزيت وحمره في الفرن للحصول على لون مشوي ممتاز.',
      'أضف الأرز المصفى إلى مرق الدجاج المغلي، واتركه يغلي حتى يتشرب المرق، ثم غط القدر وهدئ النار تماماً لمدة 20 دقيقة.',
      'اسكب الكبسة في طبق تقديم كبير وضع الدجاج المحمر فوقها، وزينها بسخاء بالمكسرات المحمصة وقدمها مع سلطة الدقوس الحارة.'
    ]
  },
  {
    id: 'recipe-3',
    title: 'مشروبات رمضانية منعشة (عصير الفيمتو بالليمون والنعناع الفوار)',
    description: 'طرق مبتكرة لتحضير أشهى المشروبات والعصائر الرمضانية المنعشة والباردة لترطيب الجسم بعد يوم صيام طويل.',
    image: 'https://public.readdy.ai/ai/img_res/ecf640ba243601ad0bf86b1a4e8b5bdc.jpg',
    time: '15 دقيقة',
    ingredients: [
      'نصف كوب شراب فيمتو مركز',
      '3 أكواب مياه غازية فوارة (سفن أب أو سبرايت) باردة جداً',
      'شرائح ليمون طازج وأوراق نعناع مغسولة جيداً',
      'كوب مكعبات ثلج مجروش'
    ],
    steps: [
      'في أكواب التقديم الطويلة، ضع بعضاً من أوراق النعناع وشرائح الليمون واضغط عليها برفق لاستخراج النكهات العطرية.',
      'املأ نصف الأكواب بالثلج المجروش لمظهر جمالي وبرودة مثالية.',
      'اسكب مقدار ملعقتين إلى ثلاث من شراب الفيمتو المركز في كل كوب فوق الثلج مباشرة.',
      'اكمل صب المياه الغازية الفوارة ببطء لتظهر تدرجات ألوان ساحرة ومنعشة.',
      'زين حواف الأكواب بشريحة ليمون وغصن نعناع صغير، وقدمه بارداً جداً فوراً لعائلتك.'
    ]
  }
];

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'radio-1',
    title: 'إذاعة القرآن الكريم',
    frequency: '98.2 FM',
    image: 'https://public.readdy.ai/ai/img_res/6ae2b1fab57ddc0a2fcc089d6e0f6de6.jpg',
    description: 'بث مباشر على مدار الساعة لآيات الذكر الحكيم بأصوات كبار القراء، إلى جانب أحاديث نبوية شريفة وبرامج فقهية وتفسيرية قيمة.',
    streamUrl: 'https://stream.radiojar.com/8s5u8wvv8v8uv' // Simulated live radio stream
  },
  {
    id: 'radio-2',
    title: 'ألف ألف إف إم',
    frequency: '101.0 FM',
    image: 'https://public.readdy.ai/ai/img_res/3180238ec265ea9c799bf5a806c35465.jpg',
    description: 'الإذاعة الشبابية السعودية الأولى، تبث منوعات ترفيهية، ثقافية، ولقاءات فنية واجتماعية تلامس تطلعات الجيل الجديد بأسلوب مرح وعصري.',
    streamUrl: 'https://stream.radiojar.com/0vpy82t16m8uv'
  },
  {
    id: 'radio-3',
    title: 'إذاعة يو إف إم الرياضية',
    frequency: '90.0 FM',
    image: 'https://public.readdy.ai/ai/img_res/41bd0677f535a03dfc769641f8be563c.jpg',
    description: 'منبر الرياضة السعودية والخليجية الأبرز، برامج حوارية تفاعلية مباشرة لتغطية مباريات دوري روشن وأحدث الأخبار الرياضية المحلية والعالمية.',
    streamUrl: 'https://stream.radiojar.com/6qy3hdz7qm8uv'
  },
  {
    id: 'radio-4',
    title: 'روتانا إف إم العربية',
    frequency: '88.0 FM',
    image: 'https://public.readdy.ai/ai/img_res/204daa0a1b2ab3ffb52813fcef88998a.jpg',
    description: 'أجمل الأغاني الطربية الكلاسيكية والحديثة من أرشيف روتانا الفني الضخم، إلى جانب لقاءات حصرية مع نجوم الغناء والدراما العربية.',
    streamUrl: 'https://stream.radiojar.com/v8t52mzeq38uv'
  }
];

export const ALL_SHOWS: Show[] = [
  ...HERO_SLIDES,
  ...FEATURED_SHOWS,
  ...POPULAR_SHOWS,
  ...RAMADAN_SHOWS,
  ...GULF_SHOWS,
  ...BOLLYWOOD_SHOWS,
  ...TURKISH_SHOWS
].filter((value, index, self) => self.findIndex(t => t.id === value.id) === index);
