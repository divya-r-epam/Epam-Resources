import type { Car, Blog, FaqItem, IAppState } from "./types";

/**
 * Encapsulated application state using the module / revealing-module pattern.
 * All state is private; access is exclusively through typed getters & setters.
 */
export const AppState: IAppState = (() => {
  let cars: Car[] = [];
  let blogs: Blog[] = [];
  let faq: FaqItem[] = [];
  let currentHeroSlide: number = 0;
  let heroAutoPlayTimer: ReturnType<typeof setInterval> | null = null;

  return {
    getCars: (): Car[] => cars,
    setCars: (data: Car[]): void => {
      cars = data;
    },
    getBlogs: (): Blog[] => blogs,
    setBlogs: (data: Blog[]): void => {
      blogs = data;
    },
    getFaq: (): FaqItem[] => faq,
    setFaq: (data: FaqItem[]): void => {
      faq = data;
    },
    getHeroSlide: (): number => currentHeroSlide,
    setHeroSlide: (index: number): void => {
      currentHeroSlide = index;
    },
    getHeroTimer: (): ReturnType<typeof setInterval> | null => heroAutoPlayTimer,
    setHeroTimer: (timer: ReturnType<typeof setInterval> | null): void => {
      heroAutoPlayTimer = timer;
    },
  };
})();
