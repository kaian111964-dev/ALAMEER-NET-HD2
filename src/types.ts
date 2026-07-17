export interface Episode {
  id: string;
  number: number;
  title?: string;
  description?: string;
  videoUrl: string;
}

export interface Season {
  id: string;
  number: number;
  title?: string;
  episodes: Episode[];
}

export interface Show {
  id: string;
  title: string;
  type: 'مسلسل' | 'فيلم' | 'راديو' | 'بث مباشر' | 'إعلان';
  category: string;
  year: number;
  rating?: number;
  image: string;
  description: string;
  tag?: string;
  episodesCount?: number;
  videoUrl?: string;
  seasons?: Season[];
  
  // Custom slider and action targets
  targetId?: string;
  targetType?: 'مسلسل' | 'فيلم' | 'راديو' | 'بث مباشر' | 'رابط خارجي';
  buttonText?: string;
  buttonUrl?: string;
  isFeatured?: boolean;
  showBadge?: boolean;
  badgeText?: string;
  badgeColor?: string;
}

export interface LiveChannel {
  id: string;
  title: string;
  description: string;
  image: string;
  isLive: boolean;
  viewersCount: string;
  streamUrl?: string;
  programGuide?: { time: string; title: string }[];
}

export interface RamadanRecipe {
  id: string;
  title: string;
  description: string;
  image: string;
  time: string;
  ingredients: string[];
  steps: string[];
}

export interface RadioStation {
  id: string;
  title: string;
  frequency: string;
  image: string;
  description: string;
  streamUrl?: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  date: string;
  rating?: number;
}
