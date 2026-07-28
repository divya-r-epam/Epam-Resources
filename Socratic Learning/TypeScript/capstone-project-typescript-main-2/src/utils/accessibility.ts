/**
 * Accessibility utility functions
 * Focus trapping, ARIA live regions, and keyboard navigation helpers
 */

/**
 * Traps focus within a modal element
 * Prevents keyboard users from tabbing outside the modal
 * @param modal - The modal element to trap focus in
 * @returns Cleanup function to remove focus trap
 */
export function trapFocus(modal: HTMLElement): () => void {
    const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusableElements.length === 0) {
        return () => undefined;
    }

    const firstFocusable = focusableElements[0] as HTMLElement;
    const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstFocusable) {
                    e.preventDefault();
                    lastFocusable.focus();
                }
            } else {
                if (document.activeElement === lastFocusable) {
                    e.preventDefault();
                    firstFocusable.focus();
                }
            }
        }
    };

    modal.addEventListener('keydown', handleKeyDown);

    // Focus the first element when modal opens
    if (firstFocusable) {
        firstFocusable.focus();
    }

    // Return cleanup function
    return () => {
        modal.removeEventListener('keydown', handleKeyDown);
    };
}

/**
 * Announces a message to screen readers using ARIA live region
 * @param message - Message to announce
 */
export function announce(message: string): void {
    const liveRegion = document.getElementById('aria-live-region');
    if (liveRegion) {
        liveRegion.textContent = message;
    } else {
        // Create live region if it doesn't exist
        const region = document.createElement('div');
        region.id = 'aria-live-region';
        region.setAttribute('role', 'status');
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'true');
        region.className = 'sr-only';
        region.style.cssText =
            'position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;';
        region.textContent = message;
        document.body.appendChild(region);
    }
}

/**
 * Removes all focus trap event listeners from a modal
 * This is handled by the cleanup function returned from trapFocus
 * Kept for API consistency
 */
export function removeFocusTrap(): void {
    // This is handled by the cleanup function returned from trapFocus
    // Kept for API consistency
}

/**
 * Sets up skip navigation link
 * Creates a hidden link that becomes visible on focus
 */
export function setupSkipLink(): void {
    const skipLink = document.getElementById('skip-to-content');
    if (!skipLink) {
        const link = document.createElement('a');
        link.id = 'skip-to-content';
        link.href = '#main-content';
        link.textContent = 'Skip to main content';
        link.className = 'skip-link';
        link.style.cssText = `
            position: absolute;
            top: -40px;
            left: 0;
            background: #000;
            color: #fff;
            padding: 8px;
            z-index: 100;
            transition: top 0.3s;
        `;
        link.addEventListener('focus', () => {
            link.style.top = '0';
        });
        link.addEventListener('blur', () => {
            link.style.top = '-40px';
        });
        document.body.insertBefore(link, document.body.firstChild);

        // Ensure main content has an id
        const main = document.querySelector('main');
        if (main && !main.id) {
            main.id = 'main-content';
        }
    }
}
