/**
 * Sticky header and back-to-top button.
 */
import { $ } from '../utils/dom.js';
import { throttle } from '../utils/dom.js';

export function initStickyHeader(): void {
    const header = $('#header');
    if (!header) return;
    window.addEventListener(
        'scroll',
        throttle(() => {
            header.classList.toggle('header-shadow', window.scrollY > 10);
        }, 100)
    );
}

export function initBackToTop(): void {
    const btn = $('#back-to-top');
    if (!btn) return;
    window.addEventListener(
        'scroll',
        throttle(() => {
            if (window.scrollY > 300) {
                btn.classList.remove('hidden');
                btn.classList.add('visible');
            } else {
                btn.classList.remove('visible');
                setTimeout(() => {
                    if (!btn.classList.contains('visible')) btn.classList.add('hidden');
                }, 300);
            }
        }, 100)
    );
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}
