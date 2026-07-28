/**
 * Dark mode toggle.
 */
import { $ } from '../utils/dom.js';
import { showToast } from '../utils/toast.js';

export function initDarkTheme(): void {
    const toggle = $('#theme-toggle');
    const toggleMobile = $('#theme-toggle-mobile');

    const isDark = localStorage.getItem('darkTheme') === 'true';
    if (isDark) {
        document.body.classList.add('dark-theme');
    }

    function handleToggle(): void {
        document.body.classList.toggle('dark-theme');
        const isNowDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('darkTheme', String(isNowDark));
        showToast(isNowDark ? 'Dark theme enabled' : 'Light theme enabled', 'success');
    }

    if (toggle) toggle.addEventListener('click', handleToggle);
    if (toggleMobile) toggleMobile.addEventListener('click', handleToggle);
}
