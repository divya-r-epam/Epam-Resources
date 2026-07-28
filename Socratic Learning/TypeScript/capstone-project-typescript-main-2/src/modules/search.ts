/**
 * Hero search tabs and search overlay.
 */
import { $, $$ } from '../utils/dom.js';
import { debounce } from '../utils/dom.js';
import { store } from '../state/store.js';
import { applyHeroDestinationSearch } from './hero-search.js';

export function initSearchTabs(): void {
    const tabs = $$('.search-tab');
    const forms = $$('.search-form');

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const tabName = tab.textContent?.toLowerCase().trim() || '';

            tabs.forEach((t) => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');

            forms.forEach((form) => {
                form.classList.remove('active');
                if ((form as HTMLElement).dataset.form === tabName) {
                    form.classList.add('active');
                }
            });
        });
    });

    const searchBtns = $$('.hero-search-btn');
    searchBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            applyHeroDestinationSearch();
        });
    });
}

export function initSearchOverlay(): void {
    const overlay = $('#search-overlay');
    const input = $('#search-input');
    const results = $('#search-results');
    const closeBtn = $('#search-close');
    const heroBtn = $('#hero-search-btn');
    if (!overlay || !input) return;

    function openSearch(): void {
        if (!overlay) return;
        overlay.classList.remove('hidden');
        requestAnimationFrame(() => overlay.classList.add('active'));
        (input as HTMLInputElement).focus();
        document.body.style.overflow = 'hidden';
    }

    function closeSearch(): void {
        if (!overlay) return;
        overlay.classList.remove('active');
        setTimeout(() => overlay.classList.add('hidden'), 300);
        document.body.style.overflow = '';
        (input as HTMLInputElement).value = '';
        if (results) results.innerHTML = '';
    }

    if (heroBtn) heroBtn.addEventListener('click', openSearch);
    if (closeBtn) closeBtn.addEventListener('click', closeSearch);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeSearch();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) closeSearch();
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            openSearch();
        }
    });

    const doSearch = debounce((query: string) => {
        if (!results) return;
        query = query.toLowerCase().trim();
        if (!query) {
            results.innerHTML = '';
            return;
        }

        let html = '';
        const matchedTours = store.tours.filter((t) => t.title.toLowerCase().includes(query));
        const matchedDests = store.destinations.filter((d) => d.name.toLowerCase().includes(query));
        const matchedSpots = store.spots.filter((s) => s.name.toLowerCase().includes(query));
        const matchedBlogs = store.blogs.filter((b) => b.title.toLowerCase().includes(query));

        if (matchedTours.length) {
            html += '<div class="search-result-category">Tours</div>';
            matchedTours.forEach((t) => {
                html += `<div class="search-result-item"><strong>${t.title}</strong> \u2014 $${t.price.toFixed(2)}/person</div>`;
            });
        }
        if (matchedDests.length) {
            html += '<div class="search-result-category mt-3">Destinations</div>';
            matchedDests.forEach((d) => {
                html += `<div class="search-result-item">${d.name} \u2014 ${d.tours} Tours</div>`;
            });
        }
        if (matchedSpots.length) {
            html += '<div class="search-result-category mt-3">Popular Spots</div>';
            matchedSpots.forEach((s) => {
                html += `<div class="search-result-item">${s.name} \u2014 ${s.tours} Tours, ${s.activities} Activities</div>`;
            });
        }
        if (matchedBlogs.length) {
            html += '<div class="search-result-category mt-3">Blog Posts</div>';
            matchedBlogs.forEach((b) => {
                html += `<div class="search-result-item">${b.title}</div>`;
            });
        }
        if (!html) html = '<p class="text-sm text-gray-400 py-4 text-center">No results found</p>';
        results.innerHTML = html;
    }, 300);

    input.addEventListener('input', () => doSearch((input as HTMLInputElement).value));
}
