/**
 * Tour card rendering, filtering, and data loading.
 */
import { $, $$ } from '../utils/dom.js';
import { fetchJSON } from '../utils/helpers.js';
import { escapeHTML } from '../utils/security.js';
import { showToast } from '../utils/toast.js';
import { store } from '../state/store.js';
import { observeAnimations } from './animations.js';
import { showErrorState, showLoadingState, clearLoadingState } from '../utils/loading.js';
import { PAGINATION } from '../config/constants.js';

interface TourData {
    title: string;
    image: string;
    rating: number;
    reviews: number;
    duration: string;
    durationKey: string;
    guests: string;
    price: number;
    badge: string;
    badgeType: string;
    category: string;
    priceRange: string;
}

let toursShown = PAGINATION.INITIAL_TOURS_SHOWN;
let tourDataCache: TourData[] = [];

/**
 * Renders a single tour card with all necessary information
 */
function renderTourCard(t: TourData): string {
    return `<article class="tour-card animate-on-scroll" data-category="${escapeHTML(t.category)}" data-duration="${escapeHTML(t.durationKey)}" data-rating="${t.rating}" data-price-range="${escapeHTML(t.priceRange)}" data-price="${t.price}">
      <div class="card-image">
        <img src="${escapeHTML(t.image)}" alt="${escapeHTML(t.title)}" loading="lazy" decoding="async" />
        <span class="tour-badge badge-${escapeHTML(t.badgeType)}">${escapeHTML(t.badge)}</span>
        <button class="tour-wishlist" aria-label="Add to wishlist" aria-pressed="false">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
        </button>
        <div class="tour-rating"><span class="tour-rating-star">★</span><span>${t.rating}</span><span class="text-gray-400">(${t.reviews} reviews)</span></div>
      </div>
      <div class="p-5">
        <h3 class="text-lg font-bold text-black mb-2">${escapeHTML(t.title)}</h3>
        <div class="flex items-center gap-4 text-sm text-[#737373] mb-4">
          <span class="flex items-center gap-1"><img src="assets/our-featured-tours/duration.svg.png" alt="duration" class="w-4 h-4 opacity-60"/>${escapeHTML(t.duration)}</span>
          <span class="flex items-center gap-1">
            <svg class="w-4 h-4 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
            ${escapeHTML(t.guests)}
          </span>
        </div>
        <div class="flex items-center justify-between card-footer">
          <div><span class="text-xl font-extrabold text-orange">$${t.price.toFixed(2)}</span><span class="text-sm text-[#737373]"> / person</span></div>
          <button class="book-now-btn" aria-label="Book ${escapeHTML(t.title)}">Book Now</button>
        </div>
      </div>
    </article>`;
}

/**
 * Renders a list of tour cards into the #tours-grid element
 */
function renderTours(tours: TourData[], append = false): void {
    const grid = $('#tours-grid') as HTMLElement | null;
    if (!grid) return;
    if (!append) grid.replaceChildren();
    const template = document.createElement('template');
    template.innerHTML = tours.map(renderTourCard).join('');
    grid.appendChild(template.content);
    requestAnimationFrame(() => observeAnimations());
    applyTourFilters();
}

/**
 * Loads tours data from JSON and renders initial tour cards
 */
export async function loadTours(): Promise<void> {
    const grid = $('#tours-grid') as HTMLElement | null;
    if (grid) showLoadingState(grid, 'tours', 6);

    try {
        const tourData = await fetchJSON<TourData[]>('data/tours.json');
        tourDataCache = tourData;
        // Convert to store format
        store.tours = tourData.map((t, index) => ({
            id: String(index),
            title: t.title,
            description: '',
            price: t.price,
            duration: t.duration,
            rating: t.rating,
            image: t.image,
            location: '',
            category: t.category,
        }));
        if (grid) clearLoadingState(grid);
        renderTours(tourData.slice(0, toursShown));
        updateLoadMoreBtn();
    } catch {
        if (grid) {
            showErrorState(grid, 'Unable to load tours.', () => {
                void loadTours();
            });
        }
    }
}

/**
 * Updates the state of the "Load More" button based on remaining tours
 */
function updateLoadMoreBtn(): void {
    const btn = $('#load-more-tours');
    if (!btn) return;
    if (toursShown >= store.tours.length) {
        (btn as HTMLButtonElement).disabled = true;
        btn.textContent = 'All Tours Loaded';
        btn.classList.add('opacity-50', 'cursor-not-allowed');
    }
}

/**
 * Applies tour filters based on selected values in filter dropdowns
 */
function applyTourFilters(): void {
    const categorySelect = $('#filter-category');
    const durationSelect = $('#filter-duration');
    const ratingSelect = $('#filter-rating');
    const priceSelect = $('#filter-price');

    if (!categorySelect || !durationSelect || !priceSelect) return;

    const selectedCategory = (categorySelect as HTMLSelectElement).value || 'all';
    const selectedDuration = (durationSelect as HTMLSelectElement).value || 'all';
    const selectedRating = (ratingSelect as HTMLSelectElement).value || 'all';
    const selectedPrice = (priceSelect as HTMLSelectElement).value || 'all';

    const cards = $$('.tour-card');
    cards.forEach((card) => {
        const cardCategory = (card as HTMLElement).dataset.category;
        const cardDuration = (card as HTMLElement).dataset.duration;
        const cardRating = parseFloat((card as HTMLElement).dataset.rating || '0');
        const cardPriceRange = (card as HTMLElement).dataset.priceRange;

        const categoryMatch =
            selectedCategory === '' ||
            selectedCategory === 'all' ||
            cardCategory === selectedCategory;
        const durationMatch =
            selectedDuration === '' ||
            selectedDuration === 'all' ||
            cardDuration === selectedDuration;
        const ratingMatch =
            selectedRating === '' ||
            selectedRating === 'all' ||
            cardRating >= parseFloat(selectedRating);
        const priceMatch =
            selectedPrice === '' || selectedPrice === 'all' || cardPriceRange === selectedPrice;

        if (categoryMatch && durationMatch && ratingMatch && priceMatch) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

/**
 * Initializes tour filter event listeners and wishlist button handlers
 */
export function initTourFilters(): void {
    // Add event listeners to select elements
    const categorySelect = $('#filter-category');
    const durationSelect = $('#filter-duration');
    const ratingSelect = $('#filter-rating');
    const priceSelect = $('#filter-price');

    [categorySelect, durationSelect, ratingSelect, priceSelect].forEach((select) => {
        if (select) {
            select.addEventListener('change', applyTourFilters);
        }
    });

    // Clear filters button
    const clearBtn = $('#clear-tour-filters');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (categorySelect) (categorySelect as HTMLSelectElement).value = '';
            if (durationSelect) (durationSelect as HTMLSelectElement).value = '';
            if (ratingSelect) (ratingSelect as HTMLSelectElement).value = '';
            if (priceSelect) (priceSelect as HTMLSelectElement).value = '';
            applyTourFilters();
        });
    }

    // Load more button
    const loadMoreBtn = $('#load-more-tours');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            toursShown += PAGINATION.TOURS_LOAD_MORE_INCREMENT;
            renderTours(tourDataCache.slice(0, toursShown), true);
            updateLoadMoreBtn();
        });
    }

    // Add wishlist button handlers
    document.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest('.tour-wishlist');
        if (!btn) return;
        const isActive = btn.classList.toggle('active');
        btn.setAttribute('aria-pressed', String(isActive));
        const svg = btn.querySelector('svg path');
        if (svg) {
            svg.setAttribute('fill', isActive ? '#ef4444' : 'none');
            svg.setAttribute('stroke', isActive ? '#ef4444' : 'currentColor');
        }
        showToast(
            isActive ? 'Added to wishlist ❤️' : 'Removed from wishlist',
            isActive ? 'success' : 'error'
        );
    });
}
