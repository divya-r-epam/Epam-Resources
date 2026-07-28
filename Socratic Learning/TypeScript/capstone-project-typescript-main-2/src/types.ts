// ─── Data Interfaces ───────────────────────────────────────────

/** Represents a car in the inventory */
export interface Car {
  id: number;
  name: string;
  category: string;
  price: number;
  year: number;
  engine: string;
  horsepower: number;
  transmission: string;
  image: string;
  description: string;
  featured: boolean;
}

/** Represents a blog article */
export interface Blog {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  category: string;
  image: string;
  readTime: string;
}

/** Represents a FAQ entry */
export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

// ─── Custom Error Types ────────────────────────────────────────

/** Custom error for data-loading failures with resource context */
export interface DataLoadError extends Error {
  resource: string;
  originalError: unknown;
}

// ─── Application Config ────────────────────────────────────────

/** Application configuration constants */
export interface AppConfig {
  readonly HERO_AUTOPLAY_INTERVAL: number;
  readonly CHAT_RESPONSE_DELAY: number;
  readonly MIN_SEARCH_LENGTH: number;
  readonly MAX_CHAT_LENGTH: number;
}

// ─── DOM Element References ────────────────────────────────────

/** Lazy-evaluated DOM element references using getters */
export interface DOMElements {
  readonly heroSlides: () => NodeListOf<Element>;
  readonly heroDots: () => NodeListOf<Element>;
  readonly heroPrev: HTMLElement | null;
  readonly heroNext: HTMLElement | null;
  readonly carGrid: HTMLElement | null;
  readonly inventoryTabs: HTMLElement | null;
  readonly blogSlider: HTMLElement | null;
  readonly faqAccordion: HTMLElement | null;
  readonly subscribeForm: HTMLFormElement | null;
  readonly chatBox: HTMLElement | null;
  readonly chatToggle: HTMLElement | null;
  readonly chatInput: HTMLInputElement | null;
  readonly chatSubmit: HTMLElement | null;
  readonly chatMessages: HTMLElement | null;
  readonly chatResponse: HTMLElement | null;
  readonly searchWrapper: HTMLElement | null;
  readonly searchInput: HTMLInputElement | null;
  readonly searchBtn: HTMLElement | null;
  readonly searchResults: HTMLElement | null;
  readonly menuToggle: HTMLElement | null;
  readonly mainNav: HTMLElement | null;
}

// ─── Application State Interface ───────────────────────────────

/** Interface for the encapsulated application state */
export interface IAppState {
  getCars: () => Car[];
  setCars: (data: Car[]) => void;
  getBlogs: () => Blog[];
  setBlogs: (data: Blog[]) => void;
  getFaq: () => FaqItem[];
  setFaq: (data: FaqItem[]) => void;
  getHeroSlide: () => number;
  setHeroSlide: (index: number) => void;
  getHeroTimer: () => ReturnType<typeof setInterval> | null;
  setHeroTimer: (timer: ReturnType<typeof setInterval> | null) => void;
}

// ─── Loaded Data Bundle ────────────────────────────────────────

/** Shape of the data bundle returned by loadAllData */
export interface LoadedData {
  cars: Car[];
  blogs: Blog[];
  faq: FaqItem[];
}

// ─── Window Extensions ─────────────────────────────────────────

/** Augment the global Window interface with app-specific cleanup hook */
declare global {
  interface Window {
    appCleanup?: () => void;
  }
}
