import { Show, LiveChannel, RamadanRecipe, RadioStation, Comment } from '../types';
import { 
  HERO_SLIDES, FEATURED_SHOWS, POPULAR_SHOWS, RAMADAN_SHOWS, 
  GULF_SHOWS, BOLLYWOOD_SHOWS, LIVE_CHANNELS, RAMADAN_RECIPES, 
  RADIO_STATIONS, ALL_SHOWS 
} from '../data';
import { db } from '../firebase';
import { ref, onValue, set, child } from 'firebase/database';

// Define the keys for localStorage
const KEYS = {
  SLIDES: 'estiraha_db_slides',
  SHOWS: 'estiraha_db_shows',
  CHANNELS: 'estiraha_db_channels',
  STATIONS: 'estiraha_db_stations',
  RECIPES: 'estiraha_db_recipes',
  COMMENTS: 'estiraha_db_comments_v2', // versioned key to prevent collision
};

// Seed local storage initially as a fast cache layer
export function initializeDB() {
  if (!localStorage.getItem(KEYS.SLIDES)) {
    localStorage.setItem(KEYS.SLIDES, JSON.stringify(HERO_SLIDES));
  }
  
  const existingShows = localStorage.getItem(KEYS.SHOWS);
  if (!existingShows) {
    localStorage.setItem(KEYS.SHOWS, JSON.stringify(ALL_SHOWS));
  } else {
    try {
      const shows: Show[] = JSON.parse(existingShows);
      const hasTurkish = shows.some(s => s.id.startsWith('turkish') || s.category.includes('تركي'));
      
      let migrated = false;
      const updatedShowsWithBadges = shows.map(s => {
        const found = ALL_SHOWS.find(ash => ash.id === s.id);
        if (found && found.showBadge && s.showBadge === undefined) {
          migrated = true;
          return {
            ...s,
            showBadge: found.showBadge,
            badgeText: found.badgeText,
            badgeColor: found.badgeColor
          };
        }
        return s;
      });

      if (migrated || !hasTurkish) {
        const finalShows = !hasTurkish
          ? [...updatedShowsWithBadges, ...ALL_SHOWS.filter(s => s.id.startsWith('turkish'))]
          : updatedShowsWithBadges;
        const uniqueShows = finalShows.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
        localStorage.setItem(KEYS.SHOWS, JSON.stringify(uniqueShows));
      }
    } catch (e) {
      console.error('Error seeding and migrating shows:', e);
    }
  }

  if (!localStorage.getItem(KEYS.CHANNELS)) {
    localStorage.setItem(KEYS.CHANNELS, JSON.stringify(LIVE_CHANNELS));
  }
  if (!localStorage.getItem(KEYS.STATIONS)) {
    localStorage.setItem(KEYS.STATIONS, JSON.stringify(RADIO_STATIONS));
  }
  if (!localStorage.getItem(KEYS.RECIPES)) {
    localStorage.setItem(KEYS.RECIPES, JSON.stringify(RAMADAN_RECIPES));
  }
  if (!localStorage.getItem(KEYS.COMMENTS)) {
    const initialComments: Record<string, Comment[]> = {};
    initialComments['hero-1'] = [
      { id: 'c1', author: 'أبو فهد', text: 'مسلسل رائع جداً ومؤثر!', date: '14/07/2026', rating: 5 },
      { id: 'c2', author: 'سارة خالد', text: 'تمثيل الأبطال مذهل كالعادة.', date: '13/07/2026', rating: 4 }
    ];
    initialComments['featured-1'] = [
      { id: 'c3', author: 'عبدالله العتيبي', text: 'عمل عظيم يليق بجمهور المنصة.', date: '12/07/2026', rating: 5 }
    ];
    localStorage.setItem(KEYS.COMMENTS, JSON.stringify(initialComments));
  }

  // Initialize local users list
  if (!localStorage.getItem('almalaki_registered_users')) {
    const initialUsers = {
      'admin': {
        username: 'أبو عبد الحميد المدير العام',
        email: 'admin',
        password: 'admin',
        isAdmin: true,
        isGuest: false,
        macAddress: 'FF:FF:FF:FF:FF:FF',
        createdAt: new Date().toISOString()
      },
      'abdulhamid@admin.com': {
        username: 'أبو عبد الحميد المدير العام',
        email: 'abdulhamid@admin.com',
        password: 'admin',
        isAdmin: true,
        isGuest: false,
        macAddress: '00:1A:2B:3C:4D:5E',
        createdAt: new Date().toISOString()
      },
      'nawaf@almalaki.com': {
        username: 'نواف العتيبي',
        email: 'nawaf@almalaki.com',
        password: 'password',
        isAdmin: false,
        isGuest: false,
        macAddress: '11:22:33:44:55:66',
        createdAt: new Date().toISOString()
      },
      'sara@almalaki.com': {
        username: 'سارة الأحمد',
        email: 'sara@almalaki.com',
        password: 'password',
        isAdmin: false,
        isGuest: false,
        macAddress: 'AA:BB:CC:DD:EE:FF',
        createdAt: new Date().toISOString()
      }
    };
    localStorage.setItem('almalaki_registered_users', JSON.stringify(initialUsers));
  }
}

// Helper to safely convert Firebase Realtime Database data into a clean array
function ensureArray<T>(data: any): T[] {
  if (!data) return [];
  if (Array.isArray(data)) {
    return data.map((item, index) => {
      if (item && typeof item === 'object') {
        const anyItem = item as any;
        if (!anyItem.id) {
          anyItem.id = `item_${index}`;
        }
      }
      return item;
    });
  }
  if (typeof data === 'object') {
    const keys = Object.keys(data);
    return keys.map((key) => {
      const item = data[key];
      if (item && typeof item === 'object') {
        const anyItem = item as any;
        if (!anyItem.id) {
          anyItem.id = key;
        }
      }
      return item;
    }).filter(item => item !== null && item !== undefined);
  }
  return [];
}

// Initialize Local Storage
initializeDB();

// Setup real-time sync with Firebase Realtime Database
export function setupFirebaseSync() {
  try {
    // 1. Slides sync
    onValue(ref(db, 'slides'), (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = ensureArray<Show>(data);
        localStorage.setItem(KEYS.SLIDES, JSON.stringify(arr));
        window.dispatchEvent(new Event('db-sync'));
      } else {
        // Remote DB is empty, auto-seed it with our local seed data
        set(ref(db, 'slides'), HERO_SLIDES).catch(err => console.warn("Seed slides error:", err));
      }
    }, (error) => {
      console.warn("Firebase slides read permissions or connection error:", error);
    });

    // 2. Shows sync
    onValue(ref(db, 'shows'), (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = ensureArray<Show>(data);
        localStorage.setItem(KEYS.SHOWS, JSON.stringify(arr));
        window.dispatchEvent(new Event('db-sync'));
      } else {
        // Remote DB is empty, auto-seed it with our local seed data
        set(ref(db, 'shows'), ALL_SHOWS).catch(err => console.warn("Seed shows error:", err));
      }
    }, (error) => {
      console.warn("Firebase shows read permissions or connection error:", error);
    });

    // 3. Channels sync
    onValue(ref(db, 'channels'), (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = ensureArray<LiveChannel>(data);
        localStorage.setItem(KEYS.CHANNELS, JSON.stringify(arr));
        window.dispatchEvent(new Event('db-sync'));
      } else {
        // Remote DB is empty, auto-seed it with our local seed data
        set(ref(db, 'channels'), LIVE_CHANNELS).catch(err => console.warn("Seed channels error:", err));
      }
    }, (error) => {
      console.warn("Firebase channels read permissions or connection error:", error);
    });

    // 4. Stations sync
    onValue(ref(db, 'stations'), (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = ensureArray<RadioStation>(data);
        localStorage.setItem(KEYS.STATIONS, JSON.stringify(arr));
        window.dispatchEvent(new Event('db-sync'));
      } else {
        // Remote DB is empty, auto-seed it with our local seed data
        set(ref(db, 'stations'), RADIO_STATIONS).catch(err => console.warn("Seed stations error:", err));
      }
    }, (error) => {
      console.warn("Firebase stations read permissions or connection error:", error);
    });

    // 5. Recipes sync
    onValue(ref(db, 'recipes'), (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const arr = ensureArray<RamadanRecipe>(data);
        localStorage.setItem(KEYS.RECIPES, JSON.stringify(arr));
        window.dispatchEvent(new Event('db-sync'));
      } else {
        // Remote DB is empty, auto-seed it with our local seed data
        set(ref(db, 'recipes'), RAMADAN_RECIPES).catch(err => console.warn("Seed recipes error:", err));
      }
    }, (error) => {
      console.warn("Firebase recipes read permissions or connection error:", error);
    });

    // 6. Comments sync
    onValue(ref(db, 'comments'), (snapshot) => {
      const data = snapshot.val();
      if (data) {
        localStorage.setItem(KEYS.COMMENTS, JSON.stringify(data));
        window.dispatchEvent(new Event('db-sync'));
      }
    }, (error) => {
      console.warn("Firebase comments read permissions or connection error:", error);
    });
  } catch (err) {
    console.error("Error setting up Firebase Realtime Database listeners:", err);
  }
}

// Start listeners instantly
setupFirebaseSync();

export const LocalDB = {
  // ---- SLIDES ----
  getSlides(): Show[] {
    const data = localStorage.getItem(KEYS.SLIDES);
    try {
      return data ? ensureArray<Show>(JSON.parse(data)) : [];
    } catch {
      return [];
    }
  },
  saveSlides(slides: Show[]): void {
    localStorage.setItem(KEYS.SLIDES, JSON.stringify(slides));
    try {
      set(ref(db, 'slides'), slides).catch(e => console.error("Firebase write error:", e));
    } catch (err) {
      console.error(err);
    }
  },

  // ---- SHOWS ----
  getShows(): Show[] {
    const data = localStorage.getItem(KEYS.SHOWS);
    try {
      return data ? ensureArray<Show>(JSON.parse(data)) : [];
    } catch {
      return [];
    }
  },
  saveShows(shows: Show[]): void {
    localStorage.setItem(KEYS.SHOWS, JSON.stringify(shows));
    try {
      set(ref(db, 'shows'), shows).catch(e => console.error("Firebase write error:", e));
    } catch (err) {
      console.error(err);
    }
  },
  addShow(show: Show): void {
    const shows = this.getShows();
    shows.unshift(show);
    this.saveShows(shows);
  },
  updateShow(updatedShow: Show): void {
    const shows = this.getShows();
    const index = shows.findIndex(s => s.id === updatedShow.id);
    if (index !== -1) {
      shows[index] = updatedShow;
      this.saveShows(shows);
    }
  },
  deleteShow(showId: string): void {
    const shows = this.getShows();
    const filtered = shows.filter(s => s.id !== showId);
    this.saveShows(filtered);

    // Also remove from slides if present
    const slides = this.getSlides();
    if (slides.some(s => s.id === showId)) {
      this.saveSlides(slides.filter(s => s.id !== showId));
    }
  },

  // ---- CHANNELS ----
  getChannels(): LiveChannel[] {
    const data = localStorage.getItem(KEYS.CHANNELS);
    try {
      return data ? ensureArray<LiveChannel>(JSON.parse(data)) : [];
    } catch {
      return [];
    }
  },
  saveChannels(channels: LiveChannel[]): void {
    localStorage.setItem(KEYS.CHANNELS, JSON.stringify(channels));
    try {
      set(ref(db, 'channels'), channels).catch(e => console.error("Firebase write error:", e));
    } catch (err) {
      console.error(err);
    }
  },
  addChannel(channel: LiveChannel): void {
    const channels = this.getChannels();
    channels.push(channel);
    this.saveChannels(channels);
  },
  updateChannel(updatedChannel: LiveChannel): void {
    const channels = this.getChannels();
    const index = channels.findIndex(c => c.id === updatedChannel.id);
    if (index !== -1) {
      channels[index] = updatedChannel;
      this.saveChannels(channels);
    }
  },
  deleteChannel(channelId: string): void {
    const channels = this.getChannels();
    this.saveChannels(channels.filter(c => c.id !== channelId));
  },

  // ---- STATIONS ----
  getStations(): RadioStation[] {
    const data = localStorage.getItem(KEYS.STATIONS);
    try {
      return data ? ensureArray<RadioStation>(JSON.parse(data)) : [];
    } catch {
      return [];
    }
  },
  saveStations(stations: RadioStation[]): void {
    localStorage.setItem(KEYS.STATIONS, JSON.stringify(stations));
    try {
      set(ref(db, 'stations'), stations).catch(e => console.error("Firebase write error:", e));
    } catch (err) {
      console.error(err);
    }
  },
  addStation(station: RadioStation): void {
    const stations = this.getStations();
    stations.push(station);
    this.saveStations(stations);
  },
  updateStation(updatedStation: RadioStation): void {
    const stations = this.getStations();
    const index = stations.findIndex(s => s.id === updatedStation.id);
    if (index !== -1) {
      stations[index] = updatedStation;
      this.saveStations(stations);
    }
  },
  deleteStation(stationId: string): void {
    const stations = this.getStations();
    this.saveStations(stations.filter(s => s.id !== stationId));
  },

  // ---- RECIPES ----
  getRecipes(): RamadanRecipe[] {
    const data = localStorage.getItem(KEYS.RECIPES);
    try {
      return data ? ensureArray<RamadanRecipe>(JSON.parse(data)) : [];
    } catch {
      return [];
    }
  },
  saveRecipes(recipes: RamadanRecipe[]): void {
    localStorage.setItem(KEYS.RECIPES, JSON.stringify(recipes));
    try {
      set(ref(db, 'recipes'), recipes).catch(e => console.error("Firebase write error:", e));
    } catch (err) {
      console.error(err);
    }
  },
  addRecipe(recipe: RamadanRecipe): void {
    const recipes = this.getRecipes();
    recipes.push(recipe);
    this.saveRecipes(recipes);
  },
  updateRecipe(updatedRecipe: RamadanRecipe): void {
    const recipes = this.getRecipes();
    const index = recipes.findIndex(r => r.id === updatedRecipe.id);
    if (index !== -1) {
      recipes[index] = updatedRecipe;
      this.saveRecipes(recipes);
    }
  },
  deleteRecipe(recipeId: string): void {
    const recipes = this.getRecipes();
    this.saveRecipes(recipes.filter(r => r.id !== recipeId));
  },

  // ---- COMMENTS ----
  getCommentsFor(itemId: string): Comment[] {
    const data = localStorage.getItem(KEYS.COMMENTS);
    const comments: Record<string, Comment[]> = data ? JSON.parse(data) : {};
    return comments[itemId] || [];
  },
  addComment(itemId: string, comment: Comment): void {
    const data = localStorage.getItem(KEYS.COMMENTS);
    const comments: Record<string, Comment[]> = data ? JSON.parse(data) : {};
    if (!comments[itemId]) {
      comments[itemId] = [];
    }
    comments[itemId].unshift(comment);
    localStorage.setItem(KEYS.COMMENTS, JSON.stringify(comments));
    try {
      set(ref(db, 'comments/' + itemId), comments[itemId]).catch(e => console.error("Firebase write error:", e));
    } catch (err) {
      console.error(err);
    }
  }
};

