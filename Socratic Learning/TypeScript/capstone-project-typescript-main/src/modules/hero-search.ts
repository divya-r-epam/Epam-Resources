/**
 * Hero search form handling and destination filtering integration.
 */
import { $, $$ } from '../utils/dom.js';
import { normalizeFilterText } from '../utils/helpers.js';
import { showToast } from '../utils/toast.js';
import { store } from '../state/store.js';
import { renderDestinationsPage } from './destinations.js';

let currentPage = 1;

export function getHeroDestinationFilters(
    formType: string
): { location: string; category: string } | null {
    if (formType === 'tours' || formType === 'hotels') {
        const locationField = $(`#destination-${formType}`) as HTMLInputElement;
        return {
            location: locationField?.value || '',
            category: '',
        };
    }

    if (formType === 'activities') {
        const activityType = ($('#activity-type') as HTMLSelectElement)?.value || '';
        const activityCategoryMap: Record<string, string> = {
            sightseeing: 'urban',
            adventure: 'adventure',
            'water sports': 'nature',
            'cultural tours': 'cultural',
            'food & wine': 'cultural',
        };

        return {
            location: '',
            category: activityCategoryMap[normalizeFilterText(activityType)] || '',
        };
    }

    return null;
}

export function applyHeroDestinationSearch(): void {
    const activeForm = $('.search-form.active');
    if (!activeForm) return;

    const formType = (activeForm as HTMLElement).dataset.form;
    if (!formType) return;
    const heroFilters = getHeroDestinationFilters(formType);

    if (!heroFilters) {
        store.heroDestinationFilters = {
            location: '',
            category: '',
        };
        currentPage = 1;
        renderDestinationsPage(currentPage);
        showToast('Use Tours or Activities to filter destination cards.', 'error');
        return;
    }

    store.heroDestinationFilters = heroFilters;
    currentPage = 1;
    renderDestinationsPage(currentPage);

    const filteredCount = getFilteredDestinations().length;
    const searchLabel = heroFilters.location || heroFilters.category || formType;

    if (filteredCount > 0) {
        showToast(`Filtered destinations for ${searchLabel}.`, 'success');
        $('#all-destinations')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
        showToast('No destinations found for that search.', 'error');
    }
}

function getFilteredDestinations() {
    if (!store.allDestinations) return [];
    const heroFilters = store.heroDestinationFilters;

    return store.allDestinations.filter((dest) => {
        // Only apply hero filters, ignore section filters for hero search
        if (heroFilters.location) {
            const destinationName = normalizeFilterText(dest.name);
            const selectedLocation = normalizeFilterText(heroFilters.location);
            const selectedTokens = selectedLocation.split(' ').filter(Boolean);
            const matchesLocation =
                destinationName.includes(selectedLocation) ||
                selectedLocation.includes(destinationName) ||
                selectedTokens.some((token) => token.length > 2 && destinationName.includes(token));

            if (!matchesLocation) return false;
        }

        if (heroFilters.category && dest.category !== heroFilters.category) return false;

        return true;
    });
}

export function initHeroSearch(): void {
    const searchBtns = $$('.hero-search-btn');
    searchBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            applyHeroDestinationSearch();
        });
    });
}
