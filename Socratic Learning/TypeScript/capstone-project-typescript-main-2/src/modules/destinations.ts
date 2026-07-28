/**
 * Destination rendering, carousel, all-destinations grid, pagination, and filtering.
 */
import { $, $$ } from '../utils/dom.js';
import { fetchJSON, normalizeFilterText } from '../utils/helpers.js';
import { escapeHTML } from '../utils/security.js';
import { store, type AllDestination, type Destination } from '../state/store.js';
import { observeAnimations } from './animations.js';
import { PAGINATION } from '../config/constants.js';
import { showErrorState, showLoadingState, clearLoadingState } from '../utils/loading.js';

let currentPage = 1;
const itemsPerPage = PAGINATION.ITEMS_PER_PAGE;

function renderDestinationItem(destination: Destination): string {
    return `<div class="destination-item"><img src="${escapeHTML(destination.image)}" alt="${escapeHTML(destination.name)}"/><h3>${escapeHTML(destination.name)}</h3><p>${destination.tours} Tours</p></div>`;
}

function renderSpotCard(destination: AllDestination): string {
    const categoryLabels: Record<string, string> = {
        adventure: 'Adventure',
        cultural: 'Cultural',
        nature: 'Nature',
        urban: 'Urban',
    };
    const durationLabels: Record<string, string> = {
        '1-3': '1-3 Days',
        '4-7': '4-7 Days',
        '8+': '8+ Days',
    };
    const ratingLabels: Record<string, string> = {
        '2': '2★',
        '3': '3★',
        '4': '4★',
        '5': '5★',
    };
    const priceLabels: Record<string, string> = {
        budget: 'Budget',
        mid: 'Standard',
        luxury: 'Premium',
    };

    const categoryLabel = categoryLabels[destination.category] || destination.category || 'All';
    const durationLabel = durationLabels[destination.duration] || destination.duration || 'All';
    const ratingLabel = ratingLabels[destination.rating] || destination.rating || 'All';
    const priceLabel = priceLabels[destination.price] || destination.price || 'All';

    return `<article class="spot-card animate-on-scroll cursor-pointer" data-spot="${escapeHTML(destination.name)}" data-tours="${destination.tours}" data-activities="${destination.activities}" data-category="${escapeHTML(destination.category || 'all')}" data-duration="${escapeHTML(destination.duration || 'all')}" data-rating="${escapeHTML(destination.rating || 'all')}" data-price="${escapeHTML(destination.price || 'all')}">
      <img loading="lazy" decoding="async" src="${escapeHTML(destination.image)}" alt="${escapeHTML(destination.name)}"/>
      <div class="spot-info">
        <h3 class="text-base font-bold text-black">${escapeHTML(destination.name)}</h3>
        <div class="flex items-center gap-2 text-xs text-[#737373] mt-1">
          <span>${destination.tours} Tours,</span><span>${destination.activities} Activities</span><span class="ml-auto">→</span>
        </div>
        <div class="flex items-center gap-2 mt-2 text-xs">
          <span class="spot-filter-tag">${categoryLabel}</span>
          <span class="spot-filter-tag">${durationLabel}</span>
          <span class="spot-filter-tag">${ratingLabel} rating</span>
          <span class="spot-filter-tag spot-price-${escapeHTML(destination.price || 'budget')}">${priceLabel} price</span>
        </div>
      </div>
    </article>`;
}

export async function loadDestinations(): Promise<void> {
    const carousel = $('#destinations-carousel') as HTMLElement | null;
    if (carousel) showLoadingState(carousel, 'destinations', 4);

    try {
        store.destinations = await fetchJSON<Destination[]>('data/destinations.json');
        if (carousel) {
            clearLoadingState(carousel);
            carousel.innerHTML = store.destinations.map(renderDestinationItem).join('');
        }
    } catch (error) {
        console.error('Failed to load destinations:', error);
        if (carousel) {
            showErrorState(carousel, 'Unable to load destinations.', () => {
                void loadDestinations();
            });
        }
    }
}

export async function loadAllDestinations(): Promise<void> {
    const grid = $('#all-destinations-grid') as HTMLElement | null;
    if (grid) showLoadingState(grid, 'all destinations', 8);

    try {
        store.allDestinations = await fetchJSON<AllDestination[]>('data/all-destinations.json');
        if (!grid) return;
        clearLoadingState(grid);

        renderDestinationsPage(currentPage);
        requestAnimationFrame(() => observeAnimations());

        grid.addEventListener('click', (event) => {
            const target = event.target as Element;
            const card = target.closest('.spot-card') as HTMLElement | null;
            if (!card) return;

            const spotName = card.dataset.spot;
            const demoModal = $('#demo-modal');
            if (!demoModal) return;

            demoModal.classList.remove('hidden');
            demoModal.classList.add('flex');
            document.body.style.overflow = 'hidden';

            const modalTitle = demoModal.querySelector('h3');
            const modalDesc = demoModal.querySelector('p');
            const modalDetail = demoModal.querySelector('.bg-gray-100 p');

            if (modalTitle) modalTitle.textContent = spotName || '';
            if (modalDesc)
                modalDesc.textContent = `Explore tours and activities in ${spotName || 'this destination'}`;
            if (modalDetail) {
                modalDetail.textContent = `${card.dataset.tours || 'Multiple'} Tours, ${card.dataset.activities || 'Various'} Activities available`;
            }
        });

        initDestinationsPagination();
        initAllDestinationsFilters();
    } catch (error) {
        console.error('Failed to load all destinations:', error);
        if (grid) {
            showErrorState(grid, 'Unable to load destinations.', () => {
                void loadAllDestinations();
            });
        }
    }
}

export function renderDestinationsPage(page: number): void {
    const grid = $('#all-destinations-grid');
    if (!grid || !store.allDestinations) return;

    const filteredDestinations = getFilteredDestinations();
    const totalPages = Math.max(1, Math.ceil(filteredDestinations.length / itemsPerPage));
    currentPage = Math.min(Math.max(1, page), totalPages);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const pageDestinations = filteredDestinations.slice(startIndex, startIndex + itemsPerPage);

    if (pageDestinations.length > 0) {
        grid.innerHTML = pageDestinations.map(renderSpotCard).join('');
    } else {
        grid.innerHTML =
            '<div id="all-destinations-no-results" class="col-span-full text-center py-12 text-gray-500"><p class="text-lg">No destinations found matching your filters.</p></div>';
    }

    const pageInfo = $('#destinations-page-info');
    if (pageInfo) {
        pageInfo.textContent =
            filteredDestinations.length === 0
                ? 'No destinations found'
                : `Page ${currentPage} of ${totalPages}`;
    }

    const prevBtn = $('#destinations-prev') as HTMLButtonElement | null;
    const nextBtn = $('#destinations-next') as HTMLButtonElement | null;
    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;

    requestAnimationFrame(() => observeAnimations());
}

function getFilteredDestinations(): AllDestination[] {
    const sectionFilters = store.allDestinationFilters;
    const heroFilters = store.heroDestinationFilters;

    return store.allDestinations.filter((destination) => {
        if (sectionFilters.category !== 'all' && destination.category !== sectionFilters.category)
            return false;
        if (sectionFilters.duration !== 'all' && destination.duration !== sectionFilters.duration)
            return false;
        if (
            sectionFilters.rating !== 'all' &&
            parseInt(destination.rating, 10) < parseInt(sectionFilters.rating, 10)
        )
            return false;
        if (sectionFilters.price !== 'all' && destination.price !== sectionFilters.price)
            return false;

        if (heroFilters.location) {
            const destinationName = normalizeFilterText(destination.name);
            const selectedLocation = normalizeFilterText(heroFilters.location);
            const selectedTokens = selectedLocation.split(' ').filter(Boolean);
            const matchesLocation =
                destinationName.includes(selectedLocation) ||
                selectedLocation.includes(destinationName) ||
                selectedTokens.some((token) => token.length > 2 && destinationName.includes(token));

            if (!matchesLocation) return false;
        }

        if (heroFilters.category && destination.category !== heroFilters.category) return false;
        return true;
    });
}

function initDestinationsPagination(): void {
    const prevBtn = $('#destinations-prev');
    const nextBtn = $('#destinations-next');

    prevBtn?.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderDestinationsPage(currentPage);
        }
    });

    nextBtn?.addEventListener('click', () => {
        const totalPages = Math.ceil(getFilteredDestinations().length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            renderDestinationsPage(currentPage);
        }
    });
}

function initAllDestinationsFilters(): void {
    const filterButtons = $$('#all-destinations .filter-btn');
    const filterOptions = $$('#all-destinations .filter-option');
    const grid = $('#all-destinations-grid');
    if (!grid || filterButtons.length === 0) return;

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', (event) => {
            event.stopPropagation();
            const filterType = (btn as HTMLElement).dataset.filterType;
            if (!filterType) return;

            const dropdown = $(`#all-filter-${filterType}-dropdown`);

            filterButtons.forEach((otherBtn) => {
                if (otherBtn !== btn) {
                    const otherType = (otherBtn as HTMLElement).dataset.filterType;
                    const otherDropdown = otherType ? $(`#all-filter-${otherType}-dropdown`) : null;
                    otherDropdown?.classList.add('hidden');
                    otherBtn.setAttribute('aria-expanded', 'false');
                }
            });

            if (dropdown) {
                dropdown.classList.toggle('hidden');
                btn.setAttribute('aria-expanded', String(!dropdown.classList.contains('hidden')));
            }
        });
    });

    filterOptions.forEach((option) => {
        option.addEventListener('click', (event) => {
            event.stopPropagation();

            const filterType = (option as HTMLElement).dataset.filterType as
                keyof typeof store.allDestinationFilters | undefined;
            const filterValue = (option as HTMLElement).dataset.filterValue;
            if (!filterType || !filterValue) return;

            store.allDestinationFilters[filterType] = filterValue as never;

            const btn = $(`#all-filter-${filterType}`);
            const label = btn?.querySelector('.filter-label');
            if (label) label.textContent = option.textContent?.trim() || '';

            const dropdown = $(`#all-filter-${filterType}-dropdown`);
            dropdown?.classList.add('hidden');
            btn?.setAttribute('aria-expanded', 'false');

            currentPage = 1;
            renderDestinationsPage(currentPage);
        });
    });

    const clearBtn = $('#clear-all-filters');
    clearBtn?.addEventListener('click', () => {
        store.allDestinationFilters = {
            category: 'all',
            duration: 'all',
            rating: 'all',
            price: 'all',
        };

        filterButtons.forEach((btn) => {
            const label = btn.querySelector('.filter-label');
            const filterType = (btn as HTMLElement).dataset.filterType;
            if (!label) return;

            if (filterType === 'category') label.textContent = 'Categories';
            else if (filterType === 'duration') label.textContent = 'Duration';
            else if (filterType === 'rating') label.textContent = 'Review / Rating';
            else if (filterType === 'price') label.textContent = 'Price range';
        });

        store.heroDestinationFilters = { location: '', category: '' };
        currentPage = 1;
        renderDestinationsPage(currentPage);
    });

    document.addEventListener('click', () => {
        filterButtons.forEach((btn) => {
            const filterType = (btn as HTMLElement).dataset.filterType;
            if (!filterType) return;
            $(`#all-filter-${filterType}-dropdown`)?.classList.add('hidden');
            btn.setAttribute('aria-expanded', 'false');
        });
    });
}
