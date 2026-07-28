/**
 * Mobile menu drawer and mobile dropdowns.
 */
import { $, $$ } from '../utils/dom.js';

const closeHandlers = new WeakMap<HTMLElement, () => void>();

export function closeMobileMenu(menu: HTMLElement): void {
    closeHandlers.get(menu)?.();
}

export function initMobileMenu(): void {
    const btn = $('#mobile-menu-btn');
    const menu = $('#mobile-menu') as HTMLElement | null;
    const closeBtn = $('#mobile-menu-close') as HTMLElement | null;
    if (!btn || !menu) return;

    function closeMenu(): void {
        if (!menu || !btn) return;
        menu.classList.remove('open');
        (menu as HTMLElement).inert = true;
        document.body.style.overflow = '';
        btn.setAttribute('aria-expanded', 'false');
        $$('.mobile-dropdown-content').forEach((c) => c.classList.remove('show'));
        $$('.mobile-dropdown-btn').forEach((b) => b.classList.remove('open'));
    }

    function openMobileMenu(): void {
        if (!menu || !btn) return;
        menu.classList.add('open');
        (menu as HTMLElement).inert = false;
        document.body.style.overflow = 'hidden';
        btn.setAttribute('aria-expanded', 'true');
    }

    btn.addEventListener('click', () => {
        const isOpen = menu.classList.contains('open');
        if (isOpen) {
            closeMenu();
        } else {
            openMobileMenu();
        }
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', closeMenu);
    }

    closeHandlers.set(menu, closeMenu);
}

export function initMobileDropdowns(): void {
    const dropdownBtns = $$('.mobile-dropdown-btn');

    dropdownBtns.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();

            const dropdownLi = btn.closest('.mobile-dropdown');
            if (!dropdownLi) return;
            const content = dropdownLi.querySelector('.mobile-dropdown-content');
            if (!content) return;

            const isOpen = content.classList.contains('show');

            $$('.mobile-dropdown-content').forEach((c) => c.classList.remove('show'));
            $$('.mobile-dropdown-btn').forEach((b) => b.classList.remove('open'));

            if (!isOpen) {
                content.classList.add('show');
                btn.classList.add('open');
            }
        });
    });

    $$('#mobile-menu .mobile-nav-link').forEach((link) => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = $(href);
                if (target) {
                    const mobileMenu = $('#mobile-menu') as HTMLElement | null;
                    if (mobileMenu) {
                        closeMobileMenu(mobileMenu);
                    }
                    setTimeout(() => {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }, 150);
                }
            }
        });
    });
}
