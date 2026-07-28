/**
 * Testimonial card rendering and data loading.
 */
import { $ } from '../utils/dom.js';
import { fetchJSON } from '../utils/helpers.js';
import { store } from '../state/store.js';
import { showErrorState, showLoadingState, clearLoadingState } from '../utils/loading.js';

interface TestimonialData {
    title: string;
    text: string;
    avatar: string;
    name: string;
    location: string;
    rating: number;
}

function renderStars(n: number): string {
    return Array.from(
        { length: n },
        () =>
            '<img loading="lazy" src="assets/they-love-travila/star.svg fill.png" alt="star" class="w-4 h-4"/>'
    ).join('');
}

function renderTestimonialCard(t: TestimonialData): string {
    return `<article class="testimonial-card flex-shrink-0 snap-start w-[90vw] sm:w-[360px] lg:w-[400px] xl:w-[420px] bg-white rounded-3xl p-6">
      <h3 class="text-lg font-bold text-black mb-3">${t.title}</h3>
      <p class="text-sm text-[#737373] leading-relaxed mb-6">${t.text}</p>
      <div class="flex items-center justify-between card-footer">
        <div class="flex items-center gap-3">
          <img loading="lazy" src="${t.avatar}" alt="${t.name}" class="w-10 h-10 rounded-full object-cover"/>
          <div><div class="text-sm font-bold text-black">${t.name}</div><div class="text-xs text-[#737373]">${t.location}</div></div>
        </div>
        <div class="flex gap-0.5">${renderStars(t.rating)}</div>
      </div>
    </article>`;
}

export async function loadTestimonials(): Promise<void> {
    const carousel = $('#testimonial-carousel') as HTMLElement | null;
    if (carousel) showLoadingState(carousel, 'testimonials', 3);

    try {
        const testData = await fetchJSON<TestimonialData[]>('data/testimonials.json');
        // Convert to store format
        store.testimonials = testData.map((t, index) => ({
            id: String(index),
            name: t.name,
            text: t.text,
            rating: t.rating,
            image: t.avatar,
            location: t.location,
        }));
        if (carousel) {
            clearLoadingState(carousel);
            carousel.innerHTML = testData.map(renderTestimonialCard).join('');
        }
    } catch (e) {
        console.error('Failed to load testimonials:', e);
        if (carousel) {
            showErrorState(carousel, 'Unable to load testimonials.', () => {
                void loadTestimonials();
            });
        }
    }
}
