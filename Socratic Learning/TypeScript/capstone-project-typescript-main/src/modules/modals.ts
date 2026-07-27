/**
 * Demo modal, booking modal, sign-in modal, and video modal.
 */
import { $ } from '../utils/dom.js';
import { showToast } from '../utils/toast.js';
import { trapFocus, announce } from '../utils/accessibility.js';

export function initDemoModal(): void {
    initEscapeToCloseDialogs();
    const demoModal = $('#demo-modal');
    const closeDemoModal = $('#close-demo-modal');
    const demoModalOk = $('#demo-modal-ok');
    let cleanupFocusTrap: (() => void) | undefined;
    let previouslyFocused: HTMLElement | null = null;

    function openDemoModal(): void {
        if (demoModal) {
            previouslyFocused = document.activeElement as HTMLElement;
            demoModal.classList.remove('hidden');
            demoModal.classList.add('flex');
            document.body.style.overflow = 'hidden';
            cleanupFocusTrap = trapFocus(demoModal as HTMLElement);
            announce('Demo modal opened');
        }
    }

    function closeDemoModalFn(): void {
        if (demoModal) {
            demoModal.classList.add('hidden');
            demoModal.classList.remove('flex');
            document.body.style.overflow = '';
            if (cleanupFocusTrap) cleanupFocusTrap();
            previouslyFocused?.focus();
            announce('Demo modal closed');
        }
    }

    if (closeDemoModal) closeDemoModal.addEventListener('click', closeDemoModalFn);
    if (demoModalOk) demoModalOk.addEventListener('click', closeDemoModalFn);
    if (demoModal) {
        demoModal.addEventListener('click', (e) => {
            if (e.target === demoModal) closeDemoModalFn();
        });
    }

    document.addEventListener('click', (e) => {
        const link = (e.target as HTMLElement).closest('[data-demo-link]');
        if (link) {
            e.preventDefault();
            openDemoModal();
        }
    });
}

export function initBookNow(): void {
    const bookingModal = $('#booking-modal');
    const closeBookingModal = $('#close-booking-modal');
    const bookingForm = $('#booking-form');
    let lastClickedBtn: HTMLElement | null = null;
    let cleanupFocusTrap: (() => void) | undefined;
    let previouslyFocused: HTMLElement | null = null;

    document.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement).closest('.book-now-btn');
        if (!btn) return;
        lastClickedBtn = btn as HTMLElement;
        const card = btn.closest('.tour-card');
        const tourName = card ? card.querySelector('h3')?.textContent?.trim() : 'this tour';

        if (bookingModal) {
            previouslyFocused = document.activeElement as HTMLElement;
            bookingModal.classList.remove('hidden');
            bookingModal.classList.add('flex');
            document.body.style.overflow = 'hidden';
            const title = $('#booking-modal-title');
            if (title) title.textContent = `Book: ${tourName}`;
            cleanupFocusTrap = trapFocus(bookingModal as HTMLElement);
            announce(`Booking modal opened for ${tourName}`);
        }
    });

    const closeBookingModalFn = () => {
        if (bookingModal) {
            bookingModal.classList.add('hidden');
            bookingModal.classList.remove('flex');
            document.body.style.overflow = '';
            if (cleanupFocusTrap) cleanupFocusTrap();
            previouslyFocused?.focus();
            announce('Booking modal closed');
        }
    };

    if (closeBookingModal) {
        closeBookingModal.addEventListener('click', closeBookingModalFn);
    }

    if (bookingModal) {
        bookingModal.addEventListener('click', (e) => {
            if (e.target === bookingModal) {
                closeBookingModalFn();
            }
        });
    }

    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(bookingForm as HTMLFormElement);
            const data = Object.fromEntries(formData);

            if (!data.fullName || !data.email || !data.phone || !data.travelDate || !data.guests) {
                showToast('Please fill in all required fields', 'error');
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(String(data.email))) {
                showToast('Please enter a valid email address', 'error');
                return;
            }

            const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
            if (!phoneRegex.test(String(data.phone))) {
                showToast('Please enter a valid phone number', 'error');
                return;
            }

            showToast('Booking submitted successfully! We will contact you soon.', 'success');

            if (lastClickedBtn) {
                lastClickedBtn.textContent = 'Booked';
                lastClickedBtn.classList.add('booked');
                (lastClickedBtn as HTMLButtonElement).disabled = true;
                (lastClickedBtn as HTMLElement).style.backgroundColor = '#22C55E';
                (lastClickedBtn as HTMLElement).style.color = '#fff';
            }

            (bookingForm as HTMLFormElement).reset();
            if (bookingModal) {
                bookingModal.classList.add('hidden');
                bookingModal.classList.remove('flex');
            }
            document.body.style.overflow = '';
        });
    }
}

export function initSignInModal(): void {
    const signinModal = $('#signin-modal');
    const closeSigninModal = $('#close-signin-modal');
    const signinForm = $('#signin-form');
    const signinBtn = $('#signin-btn');
    let cleanupFocusTrap: (() => void) | undefined;
    let previouslyFocused: HTMLElement | null = null;

    const openSignInModal = () => {
        if (signinModal) {
            previouslyFocused = document.activeElement as HTMLElement;
            signinModal.classList.remove('hidden');
            signinModal.classList.add('flex');
            document.body.style.overflow = 'hidden';
            cleanupFocusTrap = trapFocus(signinModal as HTMLElement);
            announce('Sign in modal opened');
        }
    };

    const closeSignInModalFn = () => {
        if (signinModal) {
            signinModal.classList.add('hidden');
            signinModal.classList.remove('flex');
            document.body.style.overflow = '';
            if (cleanupFocusTrap) cleanupFocusTrap();
            previouslyFocused?.focus();
            announce('Sign in modal closed');
        }
    };

    if (signinBtn) {
        signinBtn.addEventListener('click', openSignInModal);
    }

    ['#mobile-signin-btn', '#mobile-header-signin-btn'].forEach((selector) => {
        const mobileSigninBtn = $(selector);
        mobileSigninBtn?.addEventListener('click', openSignInModal);
    });

    if (closeSigninModal) {
        closeSigninModal.addEventListener('click', closeSignInModalFn);
    }

    if (signinModal) {
        signinModal.addEventListener('click', (e) => {
            if (e.target === signinModal) {
                closeSignInModalFn();
            }
        });
    }

    if (signinForm) {
        signinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(signinForm as HTMLFormElement);
            const data = Object.fromEntries(formData);

            if (!data.email || !data.password) {
                showToast('Please fill in all required fields', 'error');
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(String(data.email))) {
                showToast('Please enter a valid email address', 'error');
                return;
            }

            if (String(data.password).length < 6) {
                showToast('Password must be at least 6 characters', 'error');
                return;
            }

            showToast('Signed in successfully!', 'success');

            const userEmail = String(data.email);
            if (signinBtn) {
                signinBtn.textContent = userEmail.split('@')[0];
            }

            (signinForm as HTMLFormElement).reset();
            if (signinModal) {
                signinModal.classList.add('hidden');
                signinModal.classList.remove('flex');
            }
            document.body.style.overflow = '';
        });
    }
}

function initEscapeToCloseDialogs(): void {
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;

        const openModal = document.querySelector<HTMLElement>('[role="dialog"]:not(.hidden)');
        if (!openModal) return;

        const closeButton = openModal.querySelector<HTMLButtonElement>(
            'button[aria-label^="Close"]'
        );
        closeButton?.click();
    });
}

export function initVideoModal(): void {
    const modal = $('#video-modal');
    const iframe = $('#video-iframe');
    const playBtn = $('#play-video');
    const closeBtn = $('#video-close');
    const backdrop = $('#video-modal-backdrop');
    if (!modal || !iframe) return;
    const videoUrl = 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1';
    let cleanupFocusTrap: (() => void) | undefined;

    function open(): void {
        if (!modal) return;
        modal.classList.remove('hidden');
        (iframe as HTMLIFrameElement).src = videoUrl;
        document.body.style.overflow = 'hidden';
        cleanupFocusTrap = trapFocus(modal as HTMLElement);
        announce('Video modal opened');
    }

    function close(): void {
        if (!modal) return;
        modal.classList.add('hidden');
        (iframe as HTMLIFrameElement).src = '';
        document.body.style.overflow = '';
        if (cleanupFocusTrap) cleanupFocusTrap();
        announce('Video modal closed');
    }

    if (playBtn) playBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (backdrop) backdrop.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) close();
    });
}
