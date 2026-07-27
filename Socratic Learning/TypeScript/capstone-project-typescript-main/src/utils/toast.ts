/**
 * Toast notification system.
 */
import { $ } from './dom.js';
import type { ErrorCode } from './errors.js';

let toastTimeout: ReturnType<typeof setTimeout> | null = null;

type ToastType = 'success' | 'error' | 'warning' | 'info';

export function showToast(message: string, type: ToastType = 'success', code?: ErrorCode): void {
    const container = $('#toast-container');
    if (!container) return;

    container.querySelectorAll('.toast').forEach((toast) => toast.remove());

    if (toastTimeout) {
        clearTimeout(toastTimeout);
        toastTimeout = null;
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const messageSpan = document.createElement('span');
    messageSpan.textContent = code ? `[${code}] ${message}` : message;

    const closeBtn = document.createElement('button');
    closeBtn.className = 'toast-close';
    closeBtn.setAttribute('aria-label', 'Close notification');
    closeBtn.textContent = '×';

    toast.append(messageSpan, closeBtn);
    container.appendChild(toast);

    const dismiss = (): void => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all .3s';
        setTimeout(() => toast.remove(), 300);
    };

    closeBtn.addEventListener('click', dismiss);

    toastTimeout = setTimeout(dismiss, 3000);
}
