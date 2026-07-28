/**
 * Desktop nav dropdowns and smooth scroll.
 */
import { $, $$ } from '../utils/dom.js';
import { closeMobileMenu } from './mobile-menu.js';

export function initDropdowns(): void {
    ['lang-menu', 'currency-menu'].forEach((id) => {
        const menu = $(`#${id}`);
        if (!menu) return;
        const dd = menu.querySelector('ul');
        if (!dd) return;
        menu.addEventListener('mouseenter', () => dd.classList.remove('hidden'));
        menu.addEventListener('mouseleave', () => dd.classList.add('hidden'));
        menu.addEventListener('keydown', (e) => {
            if ((e as KeyboardEvent).key === 'Escape') dd.classList.add('hidden');
        });
    });

    $$('.nav-link').forEach((link) => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = $(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                    const mobileMenu = $('#mobile-menu') as HTMLElement | null;
                    if (mobileMenu && mobileMenu.classList.contains('open')) {
                        closeMobileMenu(mobileMenu);
                    }
                }
            }
        });
    });

    $$('.group ul li a').forEach((dropdownLink) => {
        dropdownLink.addEventListener('click', (e) => {
            const href = dropdownLink.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = $(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}
