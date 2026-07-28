/**
 * Newsletter subscription, contact form validation, and booking form.
 */
import { $ } from '../utils/dom.js';
import { showToast } from '../utils/toast.js';
import { ERROR_CODES } from '../utils/errors.js';

export function initNewsletter(): void {
    const form = $('#newsletter-form');
    const btn = $('#subscribe-btn');
    const input = $('#newsletter-input');
    const msg = $('#newsletter-msg');
    if (!btn || !input) return;
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let subscribedEmails: string[] = [];
    try {
        subscribedEmails = JSON.parse(localStorage.getItem('subscribedEmails') || '[]') as string[];
    } catch (error) {
        console.error(`[${ERROR_CODES.STORAGE_READ_FAILED}] Could not read subscriptions:`, error);
        showToast(
            'Saved subscriptions could not be loaded.',
            'warning',
            ERROR_CODES.STORAGE_READ_FAILED
        );
    }

    const setMessage = (text: string, className: string): void => {
        if (!msg) return;
        msg.textContent = text;
        msg.className = `text-xs mt-2 min-h-4 ${className}`;
    };

    const handleSubscribe = (event?: Event): void => {
        if (event) event.preventDefault();
        const val = (input as HTMLInputElement).value.trim().toLowerCase();
        if (!val) {
            input.setAttribute('aria-invalid', 'true');
            input.setAttribute('aria-describedby', 'newsletter-msg');
            showToast('Please enter your email address', 'error');
            setMessage('Please enter your email', 'text-red-400');
            (input as HTMLInputElement).focus();
            return;
        }
        if (!emailRe.test(val)) {
            input.setAttribute('aria-invalid', 'true');
            input.setAttribute('aria-describedby', 'newsletter-msg');
            showToast('Please enter a valid email address', 'error');
            setMessage('Invalid email format', 'text-red-400');
            (input as HTMLInputElement).focus();
            return;
        }

        if (subscribedEmails.includes(val)) {
            input.setAttribute('aria-invalid', 'true');
            input.setAttribute('aria-describedby', 'newsletter-msg');
            showToast('This email is already subscribed', 'error');
            setMessage('Email already subscribed', 'text-red-400');
            (input as HTMLInputElement).focus();
            return;
        }

        try {
            subscribedEmails.push(val);
            localStorage.setItem('subscribedEmails', JSON.stringify(subscribedEmails));
        } catch (error) {
            console.error(
                `[${ERROR_CODES.STORAGE_WRITE_FAILED}] Could not save subscription:`,
                error
            );
            showToast(
                'Your subscription could not be saved.',
                'error',
                ERROR_CODES.STORAGE_WRITE_FAILED
            );
            return;
        }

        input.setAttribute('aria-invalid', 'false');
        showToast('Subscribed successfully!', 'success');
        setMessage('Thank you for subscribing!', 'text-green-400');
        (input as HTMLInputElement).value = '';
        (btn as HTMLButtonElement).disabled = true;
        setTimeout(() => {
            (btn as HTMLButtonElement).disabled = false;
        }, 800);
    };

    if (form) {
        form.addEventListener('submit', handleSubscribe);
    } else {
        btn.addEventListener('click', handleSubscribe);
    }
}

export function initContactForm(): void {
    const form = $('#contact-form');
    if (!form) return;

    const validators: Record<string, { test: (v: string) => boolean; msg: string }> = {
        'contact-name': {
            test: (v) => v.length >= 2,
            msg: 'Name must be at least 2 characters',
        },
        'contact-email': {
            test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
            msg: 'Please enter a valid email',
        },
        'contact-phone': {
            test: (v) => /^[+]?[\d\s()-]{7,15}$/.test(v),
            msg: 'Please enter a valid phone number',
        },
        'contact-subject': {
            test: (v) => v.length >= 3,
            msg: 'Subject must be at least 3 characters',
        },
        'contact-message': {
            test: (v) => v.length >= 10,
            msg: 'Message must be at least 10 characters',
        },
    };

    function validateField(id: string): boolean {
        const input = $(`#${id}`);
        const error = $(`#${id.replace('contact-', '')}-error`);
        if (!input || !validators[id]) return true;
        const val = (input as HTMLInputElement).value.trim();
        const valid = Boolean(val && validators[id].test(val));
        input.classList.toggle('error', !valid);
        input.classList.toggle('success', valid);
        input.setAttribute('aria-invalid', String(!valid));
        if (error) input.setAttribute('aria-describedby', error.id);
        if (error) {
            error.textContent = valid ? '' : validators[id].msg;
            error.classList.toggle('hidden', valid);
        }
        return valid;
    }

    Object.keys(validators).forEach((id) => {
        const input = $(`#${id}`);
        if (input) input.addEventListener('blur', () => validateField(id));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let valid = true;
        Object.keys(validators).forEach((id) => {
            if (!validateField(id)) valid = false;
        });

        if (valid) {
            const success = $('#contact-success');
            if (success) success.classList.remove('hidden');
            showToast('Message sent successfully! \u2709\ufe0f', 'success');
            setTimeout(() => {
                (form as HTMLFormElement).reset();
                Object.keys(validators).forEach((id) => {
                    const input = $(`#${id}`);
                    if (input) {
                        input.classList.remove('error', 'success');
                    }
                });
                if (success) success.classList.add('hidden');
            }, 3000);
        } else {
            const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
            firstInvalid?.focus();
            showToast('Please fix the errors in the form', 'error');
        }
    });
}
