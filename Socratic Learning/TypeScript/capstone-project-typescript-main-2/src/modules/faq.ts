/**
 * FAQ accordion component.
 */
import { $$ } from '../utils/dom.js';

export function initAccordion(): void {
    $$('.accordion-header').forEach((header) => {
        header.addEventListener('click', () => {
            const item = header.closest('.accordion-item');
            if (!item) return;
            const content = item.querySelector('.accordion-content');
            if (!content) return;
            const isOpen = header.getAttribute('aria-expanded') === 'true';

            // Close all others
            $$('.accordion-item').forEach((other) => {
                if (other !== item) {
                    const otherHeader = other.querySelector('.accordion-header');
                    const otherContent = other.querySelector('.accordion-content');
                    if (otherHeader) otherHeader.setAttribute('aria-expanded', 'false');
                    if (otherContent) {
                        (otherContent as HTMLElement).style.maxHeight = '0';
                        otherContent.classList.remove('open');
                    }
                }
            });

            // Toggle current
            header.setAttribute('aria-expanded', String(!isOpen));
            if (!isOpen) {
                (content as HTMLElement).style.maxHeight = content.scrollHeight + 'px';
                content.classList.add('open');
            } else {
                (content as HTMLElement).style.maxHeight = '0';
                content.classList.remove('open');
            }
        });
    });
}
