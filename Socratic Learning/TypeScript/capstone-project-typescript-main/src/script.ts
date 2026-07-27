/**
 * Travila - Main Application Entry Point
 * ES Modules — all data loaded dynamically from JSON
 */

// Data loading modules
import { loadTours, initTourFilters } from './modules/tours.js';
import { loadBlogs } from './modules/blog.js';
import { loadDestinations, loadAllDestinations } from './modules/destinations.js';
import { loadTestimonials } from './modules/testimonials.js';

// UI interaction modules
import { initDropdowns } from './modules/navigation.js';
import { initMobileMenu, initMobileDropdowns } from './modules/mobile-menu.js';
import { initDarkTheme } from './modules/theme.js';
import { initLangCurrencyDropdowns } from './modules/currency.js';
import { initSearchTabs, initSearchOverlay } from './modules/search.js';
import { initHeroSearch } from './modules/hero-search.js';

// Accessibility modules
import { setupSkipLink } from './utils/accessibility.js';

// Carousel modules
import {
    initDestinationsCarousel,
    initPromoCarousel,
    initTestimonialsCarousel,
} from './modules/carousels.js';

// Modal modules
import { initDemoModal, initBookNow, initSignInModal, initVideoModal } from './modules/modals.js';

// Form modules
import { initNewsletter, initContactForm } from './modules/forms.js';

// Other UI modules
import { initAccordion } from './modules/faq.js';
import { observeAnimations } from './modules/animations.js';
import { initStickyHeader, initBackToTop } from './modules/header.js';
import { initChatbot } from './modules/chatbot.js';
import { showToast } from './utils/toast.js';
import { ERROR_CODES } from './utils/errors.js';

/* ==============================
 * INITIALIZATION
 * ============================== */
document.addEventListener('DOMContentLoaded', async () => {
    // Load all dynamic data in parallel
    const dataLoadResults = await Promise.allSettled([
        loadTours(),
        loadBlogs(),
        loadDestinations(),
        loadAllDestinations(),
        loadTestimonials(),
    ]);

    dataLoadResults.forEach((result) => {
        if (result.status === 'rejected') {
            console.error(
                `[${ERROR_CODES.DATA_LOAD_FAILED}] A data module failed to initialize:`,
                result.reason
            );
            showToast(
                'Some travel content could not be loaded. Please refresh and try again.',
                'warning',
                ERROR_CODES.DATA_LOAD_FAILED
            );
        }
    });

    // Initialize all interactive features
    setupSkipLink();
    initDropdowns();
    initMobileMenu();
    initMobileDropdowns();
    initLangCurrencyDropdowns();
    initDarkTheme();
    initDemoModal();
    initSearchTabs();
    initHeroSearch();
    initDestinationsCarousel();
    initPromoCarousel();
    initTestimonialsCarousel();
    initTourFilters();
    initStickyHeader();
    initNewsletter();
    initAccordion();
    initContactForm();
    initSearchOverlay();
    initVideoModal();
    initBackToTop();
    initBookNow();
    initSignInModal();
    initChatbot();
    observeAnimations();
});
