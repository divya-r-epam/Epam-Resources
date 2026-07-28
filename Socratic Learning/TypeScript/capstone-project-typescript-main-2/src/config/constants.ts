/**
 * Application-wide constants
 * Centralizes magic numbers and configuration values
 */

// Pagination constants
export const PAGINATION = {
    ITEMS_PER_PAGE: 4,
    INITIAL_TOURS_SHOWN: 6,
    TOURS_LOAD_MORE_INCREMENT: 6,
} as const;

// Animation delays
export const ANIMATION = {
    DELAYS: [100, 200, 300] as const,
    SCROLL_ANIMATION_DELAY: 100,
} as const;

// Carousel configuration
export const CAROUSEL_CONFIG = {
    DESTINATIONS: {
        gap: 32,
        interval: 3500,
    },
    PROMO: {
        gap: 24,
        interval: 4000,
    },
    TESTIMONIALS: {
        cardWidth: 380,
        gap: 24,
        animationDuration: 300,
    },
} as const;

// Toast notification configuration
export const TOAST = {
    DURATION: 3000,
    FADE_DURATION: 300,
    REMOVE_DELAY: 3400,
} as const;

// Fetch configuration
export const FETCH = {
    DEFAULT_TIMEOUT: 5000,
    DEFAULT_RETRIES: 2,
} as const;

// Form validation
export const VALIDATION = {
    MIN_PASSWORD_LENGTH: 6,
    MIN_NAME_LENGTH: 2,
    MIN_SUBJECT_LENGTH: 3,
    MIN_MESSAGE_LENGTH: 10,
    MIN_PHONE_LENGTH: 7,
    MAX_PHONE_LENGTH: 15,
} as const;

// Debounce/throttle timing
export const TIMING = {
    DEBOUNCE_DELAY: 300,
    THROTTLE_DELAY: 100,
    RESIZE_DEBOUNCE: 150,
    CAROUSEL_SCROLL_DELAY: 80,
} as const;

// API endpoints
export const API = {
    CHAT: 'http://localhost:3000/api/chat',
} as const;
