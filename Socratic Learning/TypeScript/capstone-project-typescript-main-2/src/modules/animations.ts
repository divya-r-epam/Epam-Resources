/**
 * Intersection Observer scroll animations.
 */
import { $$ } from '../utils/dom.js';

export function observeAnimations(): void {
    if (!('IntersectionObserver' in window)) {
        $$('.animate-on-scroll').forEach((el) => el.classList.add('visible'));
        return;
    }
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    $$('.animate-on-scroll').forEach((el, i) => {
        const delayClass = `delay-${(i % 3) * 100 + 100}`;
        if (
            !el.classList.contains('delay-100') &&
            !el.classList.contains('delay-200') &&
            !el.classList.contains('delay-300')
        ) {
            el.classList.add(delayClass);
        }
        observer.observe(el);
    });
}
