/**
 * Shared loading and fallback UI helpers for data-driven sections.
 */
import { escapeHTML } from './security.js';

export function showLoadingState(element: HTMLElement, label: string, count = 3): void {
    element.setAttribute('aria-busy', 'true');
    element.innerHTML = Array.from(
        { length: count },
        () => `
        <div class="loading-card" aria-hidden="true">
            <div class="loading-skeleton loading-skeleton-image"></div>
            <div class="loading-skeleton loading-skeleton-line loading-skeleton-title"></div>
            <div class="loading-skeleton loading-skeleton-line"></div>
        </div>
    `
    ).join('');
    element.setAttribute('aria-label', `Loading ${escapeHTML(label)}`);
}

export function showErrorState(element: HTMLElement, message: string, retry?: () => void): void {
    element.setAttribute('aria-busy', 'false');
    element.innerHTML = `
        <div class="data-state col-span-full" role="alert">
            <p class="data-state-title">${escapeHTML(message)}</p>
            ${retry ? '<button type="button" class="data-state-retry">Try again</button>' : ''}
        </div>
    `;

    if (retry) {
        element
            .querySelector<HTMLButtonElement>('.data-state-retry')
            ?.addEventListener('click', retry);
    }
}

export function clearLoadingState(element: HTMLElement): void {
    element.removeAttribute('aria-busy');
    element.removeAttribute('aria-label');
}
