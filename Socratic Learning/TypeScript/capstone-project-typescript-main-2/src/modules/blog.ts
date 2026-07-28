/**
 * Blog card rendering, data loading, and modal interactions.
 */
import { $ } from '../utils/dom.js';
import { fetchJSON } from '../utils/helpers.js';
import { escapeHTML } from '../utils/security.js';
import { showToast } from '../utils/toast.js';
import { store } from '../state/store.js';
import { observeAnimations } from './animations.js';
import { showErrorState, showLoadingState, clearLoadingState } from '../utils/loading.js';

interface BlogData {
    id: number;
    title: string;
    excerpt: string;
    content: string;
    author: string;
    date: string;
    image: string;
    category: string;
    authorAvatar: string;
    readTime: string;
    comments: number;
}

function renderBlogCard(b: BlogData): string {
    return `<article class="news-card animate-on-scroll" data-blog-id="${b.id}">
      <div class="news-image">
        <img loading="lazy" decoding="async" src="${escapeHTML(b.image)}" alt="${escapeHTML(b.title)}" />
        <span class="absolute top-4 left-4 bg-white text-black text-xs font-bold px-3 py-1 rounded-full">${escapeHTML(b.category)}</span>
        <button class="like-btn absolute top-4 right-4 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-gray-100 transition" aria-label="Save article" aria-pressed="false">
          <svg class="w-4 h-4 like-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
        </button>
      </div>
      <div class="p-5">
        <div class="flex items-center gap-4 text-xs text-[#737373] mb-3">
          <span class="flex items-center gap-1"><img src="assets/news-tips-guides/SVG.png" alt="date" class="w-3 h-3 opacity-60"/>${escapeHTML(b.date)}</span>
          <span class="flex items-center gap-1"><img src="assets/news-tips-guides/time.svg.png" alt="time" class="w-3 h-3 opacity-60"/>${escapeHTML(b.readTime)}</span>
          <span class="flex items-center gap-1"><img src="assets/news-tips-guides/comment.svg.png" alt="comments" class="w-3 h-3 opacity-60"/>${b.comments} comments</span>
        </div>
        <h3 class="text-base font-bold text-black mb-4 leading-snug">${escapeHTML(b.title)}</h3>
        <div class="flex items-center justify-between card-footer">
          <div class="flex items-center gap-2">
            <img loading="lazy" src="${escapeHTML(b.authorAvatar)}" alt="${escapeHTML(b.author)}" class="w-8 h-8 rounded-full object-cover"/>
            <span class="text-sm font-semibold text-black">${escapeHTML(b.author)}</span>
          </div>
          <button class="keep-reading-btn px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-black hover:bg-black hover:text-white transition">Keep Reading</button>
        </div>
      </div>
    </article>`;
}

export async function loadBlogs(): Promise<void> {
    const grid = $('#blog-grid') as HTMLElement | null;
    if (grid) showLoadingState(grid, 'blog posts', 3);

    try {
        const blogData = await fetchJSON<BlogData[]>('data/blog-posts.json');
        // Convert to store format
        store.blogs = blogData.map((b) => ({
            id: String(b.id),
            title: b.title,
            excerpt: b.excerpt,
            content: b.content,
            author: b.author,
            date: b.date,
            image: b.image,
            category: b.category,
        }));
        if (grid) {
            clearLoadingState(grid);
            grid.innerHTML = blogData.slice(0, 3).map(renderBlogCard).join('');
            requestAnimationFrame(() => observeAnimations());

            // Add click handlers for like buttons
            grid.querySelectorAll('.like-btn').forEach((btn) => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const isPressed = btn.getAttribute('aria-pressed') === 'true';
                    btn.setAttribute('aria-pressed', String(!isPressed));

                    const icon = btn.querySelector('.like-icon');
                    if (!isPressed && icon) {
                        icon.setAttribute('fill', '#ef4444');
                        icon.setAttribute('stroke', '#ef4444');
                        showToast('Article saved to favorites!', 'success');
                    } else if (icon) {
                        icon.setAttribute('fill', 'none');
                        icon.setAttribute('stroke', 'currentColor');
                        showToast('Article removed from favorites', 'success');
                    }
                });
            });

            // Add click handlers for keep reading buttons
            grid.querySelectorAll('.keep-reading-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const card = btn.closest('.news-card');
                    const postId = Number((card as HTMLElement)?.dataset.blogId);
                    const post = blogData.find((blog) => blog.id === postId);
                    if (post) openBlogModal(post);
                });
            });
        }
    } catch (error) {
        console.error('Failed to load blogs:', error);
        if (grid) {
            showErrorState(grid, 'Unable to load blog posts.', () => {
                void loadBlogs();
            });
        }
    }
}

function openBlogModal(post: BlogData): void {
    const demoModal = $('#demo-modal');
    if (!demoModal) return;

    const title = demoModal.querySelector('h3');
    const intro = demoModal.querySelector(':scope > div > p');
    const detail = demoModal.querySelector('.bg-gray-100 p');
    const okButton = $('#demo-modal-ok');
    const articleBody: Record<string, string> = {
        Travel: 'Plan smarter with flexible dates, saved booking details, and a short list of must-see places before you leave. Travila helps you compare tours, tickets, rentals, and stays in one travel flow.',
        Cultural:
            'Explore local traditions, food, architecture, and guided routes that help you understand the story behind each destination. Choose cultural tours when you want a richer, slower trip.',
        Discovery:
            'Look beyond the headline attractions with neighborhood walks, smaller viewpoints, local markets, and seasonal activities that make each itinerary feel personal.',
    };

    if (title) title.textContent = post.title;
    if (intro)
        intro.textContent = `${post.category} article by ${post.author} • ${post.date} • ${post.readTime}`;
    if (detail)
        detail.textContent =
            articleBody[post.category] ||
            'Use Travila to discover matching tours, activities, tickets, and travel ideas for your next trip.';
    if (okButton) okButton.textContent = 'Close Article';

    demoModal.classList.remove('hidden');
    demoModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
}
