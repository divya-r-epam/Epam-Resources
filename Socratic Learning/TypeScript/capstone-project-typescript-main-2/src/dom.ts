import type { DOMElements } from "./types";

/**
 * Helper function for typed DOM element retrieval.
 * Provides a single consistent pattern for accessing elements by ID.
 *
 * @template T - The specific HTMLElement subtype expected.
 * @param id - The element's ID attribute.
 * @returns The typed element, or null if not found.
 */
const getElement = <T extends HTMLElement>(id: string): T | null => {
  return document.getElementById(id) as T | null;
};

/**
 * Lazy-evaluated DOM element references using getters.
 * This avoids stale references if elements are not yet in the DOM
 * at module load time, and provides consistent runtime validation.
 */
export const DOM: DOMElements = {
  get heroSlides(): () => NodeListOf<Element> {
    return () => document.querySelectorAll(".hero-slide");
  },
  get heroDots(): () => NodeListOf<Element> {
    return () => document.querySelectorAll(".slider-dot");
  },
  get heroPrev(): HTMLElement | null {
    return getElement("heroPrev");
  },
  get heroNext(): HTMLElement | null {
    return getElement("heroNext");
  },
  get carGrid(): HTMLElement | null {
    return getElement("carGrid");
  },
  get inventoryTabs(): HTMLElement | null {
    return getElement("inventoryTabs");
  },
  get blogSlider(): HTMLElement | null {
    return getElement("blogSlider");
  },
  get faqAccordion(): HTMLElement | null {
    return getElement("faqAccordion");
  },
  get subscribeForm(): HTMLFormElement | null {
    return getElement<HTMLFormElement>("subscribeForm");
  },
  get chatBox(): HTMLElement | null {
    return getElement("chatBox");
  },
  get chatToggle(): HTMLElement | null {
    return getElement("chatToggle");
  },
  get chatInput(): HTMLInputElement | null {
    return getElement<HTMLInputElement>("chatInput");
  },
  get chatSubmit(): HTMLElement | null {
    return getElement("chatSubmit");
  },
  get chatMessages(): HTMLElement | null {
    return getElement("chatMessages");
  },
  get chatResponse(): HTMLElement | null {
    return getElement("chatResponse");
  },
  get searchWrapper(): HTMLElement | null {
    return getElement("searchWrapper");
  },
  get searchInput(): HTMLInputElement | null {
    return getElement<HTMLInputElement>("searchInput");
  },
  get searchBtn(): HTMLElement | null {
    return getElement("searchBtn");
  },
  get searchResults(): HTMLElement | null {
    return getElement("searchResults");
  },
  get menuToggle(): HTMLElement | null {
    return getElement("menuToggle");
  },
  get mainNav(): HTMLElement | null {
    return getElement("mainNav");
  },
};
