/**
 * Language and currency dropdown selectors.
 */
import { $, $$ } from '../utils/dom.js';
import { showToast } from '../utils/toast.js';

export function initLangCurrencyDropdowns(): void {
    const langMenu = $('#lang-menu');
    const langDropdown = $('#lang-dropdown');
    const langTrigger = langMenu?.querySelector('.flex.items-center');
    const currencyMenu = $('#currency-menu');
    const currencyDropdown = $('#currency-dropdown');
    const currencyTrigger = currencyMenu?.querySelector('.flex.items-center');
    const mobileCurrencyMenu = $('#mobile-currency-menu');
    const mobileCurrencyDropdown = $('#mobile-currency-dropdown');
    const mobileCurrencyTrigger = $('#mobile-currency-trigger');

    if (langMenu && langDropdown && langTrigger) {
        langTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            langDropdown.classList.toggle('hidden');
            currencyDropdown?.classList.add('hidden');
        });

        langDropdown.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const langCode =
                    link.querySelector('span')?.textContent || (link.textContent || '').trim();
                const flagImg = link.querySelector('img');
                if (flagImg && langTrigger.querySelector('img')) {
                    (langTrigger.querySelector('img') as HTMLImageElement).src = flagImg.src;
                }
                const langLabel = langTrigger.querySelector('.lang-label');
                if (langLabel) langLabel.textContent = langCode;
                langDropdown.classList.add('hidden');
                showToast(`Language changed to ${langCode}`, 'success');
            });
        });
    }

    if (currencyMenu && currencyDropdown && currencyTrigger) {
        currencyTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            currencyDropdown.classList.toggle('hidden');
            mobileCurrencyDropdown?.classList.add('hidden');
            mobileCurrencyTrigger?.setAttribute('aria-expanded', 'false');
            langDropdown?.classList.add('hidden');
        });
    }

    if (mobileCurrencyMenu && mobileCurrencyDropdown && mobileCurrencyTrigger) {
        mobileCurrencyTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = mobileCurrencyDropdown.classList.toggle('hidden') === false;
            mobileCurrencyTrigger.setAttribute('aria-expanded', String(isOpen));
            currencyDropdown?.classList.add('hidden');
            langDropdown?.classList.add('hidden');
        });
    }

    function updateCurrencyDisplay(symbol: string, code = ''): void {
        $$('.currency-label').forEach((label) => {
            label.textContent = symbol;
            (label as HTMLElement).dataset.currencySymbol = symbol;
            if (code) (label as HTMLElement).dataset.currencyCode = code;
        });
        localStorage.setItem('selectedCurrency', symbol);
        if (code) localStorage.setItem('selectedCurrencyCode', code);
    }

    const savedCurrency = localStorage.getItem('selectedCurrency');
    if (savedCurrency) {
        updateCurrencyDisplay(savedCurrency, localStorage.getItem('selectedCurrencyCode') || '');
    }

    [currencyDropdown, mobileCurrencyDropdown].filter(Boolean).forEach((dropdown) => {
        dropdown!.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const currencySymbol = link.dataset.symbol;
                const currencyCode = (link.textContent || '').trim();
                if (currencySymbol) {
                    updateCurrencyDisplay(currencySymbol, currencyCode);
                    if (currencyDropdown) currencyDropdown.classList.add('hidden');
                    mobileCurrencyDropdown?.classList.add('hidden');
                    mobileCurrencyTrigger?.setAttribute('aria-expanded', 'false');
                    showToast(`Currency changed to ${currencyCode}`, 'success');
                }
            });
        });
    });

    document.addEventListener('click', () => {
        langDropdown?.classList.add('hidden');
        currencyDropdown?.classList.add('hidden');
        mobileCurrencyDropdown?.classList.add('hidden');
        mobileCurrencyTrigger?.setAttribute('aria-expanded', 'false');
    });
}
