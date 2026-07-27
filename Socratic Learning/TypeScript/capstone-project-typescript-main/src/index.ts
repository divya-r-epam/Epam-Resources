// ES6 Module Compliance
// import { initApp } from './main.ts';
// export const startApp = initApp;

import { AppState } from "./state";
import { loadAllData } from "./data";
import { renderAllSections } from "./renderers";
import {
  initHeroSlider,
  initTabs,
  initAccordion,
  initSubscribeForm,
  initChatBox,
  initSearch,
  initActiveNav,
  cleanupEventListeners,
  registerServiceWorker,
} from "./features";
import type { LoadedData } from "./types";

/**
 * Load JSON data into application state and render all sections.
 */
const initializeData = async (): Promise<void> => {
  const { cars, blogs, faq }: LoadedData = await loadAllData();
  AppState.setCars(cars);
  AppState.setBlogs(blogs);
  AppState.setFaq(faq);
  renderAllSections();
};

/**
 * Bootstrap the entire application.
 * Provides meaningful error feedback if data loading fails,
 * but still initializes interactive features for a graceful fallback.
 */
const initApp = async (): Promise<void> => {
  try {
    await initializeData();
  } catch (err: unknown) {
    console.error("Failed to initialize application data:", err);

    // Show user-friendly error message in the UI
    const errorDiv: HTMLDivElement = document.createElement("div");
    errorDiv.className = "app-error";
    errorDiv.style.cssText =
      "position:fixed;top:80px;left:50%;transform:translateX(-50%);" +
      "background:#1c1c28;border:1px solid #e74c3c;color:#e74c3c;" +
      "padding:12px 24px;border-radius:8px;z-index:9999;font-size:0.875rem;";
    errorDiv.textContent =
      "Failed to load application data. Please refresh the page.";
    document.body.prepend(errorDiv);
  }

  // Initialize interactive features regardless (graceful degradation)
  initHeroSlider();
  initTabs();
  initAccordion();
  initSubscribeForm();
  initChatBox();
  initSearch();
  initActiveNav();
  registerServiceWorker();

  // Provide cleanup hook logically (optional usage)
  window.appCleanup = cleanupEventListeners;
};

// Start application
initApp();

export { initApp, initializeData };
