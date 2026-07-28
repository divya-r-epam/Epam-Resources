/**
 * Seamless carousel utility, destinations carousel, promo carousel, and testimonials carousel.
 */
import { $, debounce } from '../utils/dom.js';
import { CAROUSEL_CONFIG, TIMING } from '../config/constants.js';

interface EventHandlers {
    element: Element;
    event: string;
    handler: EventListener;
}

/**
 * Initializes a seamless carousel with auto-scroll and navigation
 */
function initSeamlessCarousel(
    carousel: Element | null,
    prev: Element | null,
    next: Element | null,
    gap: number,
    interval: number
): () => void {
    if (!carousel || !prev || !next || carousel.children.length < 2) return () => {};
    let autoScroll: ReturnType<typeof setInterval> | undefined;
    const wrapper = carousel.parentElement;
    if (!wrapper) return () => {};

    const originalCards = Array.from(carousel.children).map((card) => card.cloneNode(true));
    let originalWidth = 0;
    let isResetting = false;

    const isMobilePromoCarousel = (): boolean =>
        carousel.id === 'promo-carousel' && window.matchMedia('(max-width: 768px)').matches;

    // Store event handlers for cleanup
    const eventHandlers: EventHandlers[] = [];

    const cardStep = (): number => {
        const firstRealCard = carousel.querySelector('[data-carousel-original="true"]');
        return firstRealCard
            ? (firstRealCard as HTMLElement).getBoundingClientRect().width + gap
            : wrapper.clientWidth;
    };

    const renderLoopTrack = (): void => {
        carousel.innerHTML = '';
        const before = originalCards.map((card) => card.cloneNode(true));
        const real = originalCards.map((card) => {
            const clone = card.cloneNode(true) as HTMLElement;
            clone.dataset.carouselOriginal = 'true';
            return clone;
        });
        const after = originalCards.map((card) => card.cloneNode(true));
        [...before, ...real, ...after].forEach((card) => carousel.appendChild(card));

        /*
         * On mobile, the promo carousel must advance by exactly one viewport.
         * Using a percentage flex-basis here is unreliable because the carousel
         * itself is a flex item inside the arrow/carousel row. Give every promo
         * card an explicit pixel width based on the actual wrapper width.
         */
        if (isMobilePromoCarousel()) {
            const mobileCardWidth = wrapper.clientWidth;
            carousel.querySelectorAll<HTMLElement>('.promo-card').forEach((card) => {
                card.style.flex = `0 0 ${mobileCardWidth}px`;
                card.style.width = `${mobileCardWidth}px`;
                card.style.minWidth = `${mobileCardWidth}px`;
            });
        }

        /*
         * The distance between the start of the real set and the start of
         * the next identical set includes the gap after the final real card.
         * This must match the distance travelled by one full loop of cards.
         */
        originalWidth = real.reduce(
            (total, card) => total + (card as HTMLElement).getBoundingClientRect().width + gap,
            0
        );
        wrapper.scrollLeft = originalWidth;
    };

    const normalizeLoopPosition = (): void => {
        if (isResetting || !originalWidth) return;
        if (wrapper.scrollLeft >= originalWidth * 2) {
            isResetting = true;
            wrapper.scrollLeft -= originalWidth;
            requestAnimationFrame(() => {
                isResetting = false;
            });
        } else if (wrapper.scrollLeft <= 0) {
            isResetting = true;
            wrapper.scrollLeft += originalWidth;
            requestAnimationFrame(() => {
                isResetting = false;
            });
        }
    };

    const move = (direction: number): void => {
        wrapper.scrollBy({ left: direction * cardStep(), behavior: 'smooth' });
        window.setTimeout(normalizeLoopPosition, 450);
    };

    const handlePrevClick = () => move(-1);
    const handleNextClick = () => move(1);
    const handleScroll = debounce(normalizeLoopPosition, TIMING.CAROUSEL_SCROLL_DELAY);

    prev.addEventListener('click', handlePrevClick);
    next.addEventListener('click', handleNextClick);
    wrapper.addEventListener('scroll', handleScroll);

    eventHandlers.push({ element: prev, event: 'click', handler: handlePrevClick });
    eventHandlers.push({ element: next, event: 'click', handler: handleNextClick });
    eventHandlers.push({ element: wrapper, event: 'scroll', handler: handleScroll });

    const startAuto = () => {
        stopAuto();
        autoScroll = setInterval(() => move(1), interval);
    };
    const stopAuto = () => {
        if (autoScroll) clearInterval(autoScroll);
    };

    const handleMouseEnter = stopAuto;
    const handleMouseLeave = startAuto;
    const handleResize = debounce(() => {
        renderLoopTrack();
    }, TIMING.RESIZE_DEBOUNCE);

    wrapper.addEventListener('mouseenter', handleMouseEnter);
    wrapper.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    eventHandlers.push({ element: wrapper, event: 'mouseenter', handler: handleMouseEnter });
    eventHandlers.push({ element: wrapper, event: 'mouseleave', handler: handleMouseLeave });
    eventHandlers.push({
        element: window as unknown as Element,
        event: 'resize',
        handler: handleResize,
    });

    renderLoopTrack();
    startAuto();

    // Return cleanup function
    return () => {
        stopAuto();
        eventHandlers.forEach(({ element, event, handler }) => {
            element.removeEventListener(event, handler);
        });
    };
}

export function initDestinationsCarousel(): void {
    initSeamlessCarousel(
        $('#destinations-carousel'),
        $('#dest-prev'),
        $('#dest-next'),
        CAROUSEL_CONFIG.DESTINATIONS.gap,
        CAROUSEL_CONFIG.DESTINATIONS.interval
    );
}

export function initPromoCarousel(): void {
    initSeamlessCarousel(
        $('#promo-carousel'),
        $('#promo-prev'),
        $('#promo-next'),
        CAROUSEL_CONFIG.PROMO.gap,
        CAROUSEL_CONFIG.PROMO.interval
    );
}

export function initTestimonialsCarousel(): void {
    const wrapper = $('.testimonial-carousel-wrapper');
    const carousel = $('#testimonial-carousel');
    const prev = $('#testimonial-prev');
    const next = $('#testimonial-next');
    if (!wrapper || !carousel || !prev || !next) return;

    const carouselElement = carousel as HTMLElement;
    const wrapperElement = wrapper as HTMLElement;

    let offset = 0;
    let isAnimating = false;

    function getCardWidth(): number {
        const card = carouselElement.querySelector('.testimonial-card');
        return card
            ? (card as HTMLElement).offsetWidth + CAROUSEL_CONFIG.TESTIMONIALS.gap
            : CAROUSEL_CONFIG.TESTIMONIALS.cardWidth;
    }

    function getMaxOffset(): number {
        const maxOffset = carouselElement.scrollWidth - wrapperElement.clientWidth;
        return Math.max(0, maxOffset);
    }

    prev.addEventListener('click', () => {
        if (isAnimating) return;
        isAnimating = true;

        if (offset <= 0) {
            carouselElement.style.transition = 'none';
            carouselElement.style.transform = `translateX(-${getMaxOffset()}px)`;
            offset = getMaxOffset();
            setTimeout(() => {
                carouselElement.style.transition = 'transform 0.3s ease';
                offset = getMaxOffset() - getCardWidth();
                carouselElement.style.transform = `translateX(-${offset}px)`;
                setTimeout(() => {
                    isAnimating = false;
                }, 300);
            }, 50);
        } else {
            offset = Math.max(0, offset - getCardWidth());
            carouselElement.style.transition = 'transform 0.3s ease';
            carouselElement.style.transform = `translateX(-${offset}px)`;
            setTimeout(() => {
                isAnimating = false;
            }, 300);
        }
    });

    next.addEventListener('click', () => {
        if (isAnimating) return;
        isAnimating = true;

        if (offset >= getMaxOffset() - getCardWidth()) {
            carouselElement.style.transition = 'none';
            carouselElement.style.transform = 'translateX(0px)';
            offset = 0;
            setTimeout(() => {
                carouselElement.style.transition = 'transform 0.3s ease';
                offset = getCardWidth();
                carouselElement.style.transform = `translateX(-${offset}px)`;
                setTimeout(() => {
                    isAnimating = false;
                }, 300);
            }, 50);
        } else {
            offset = Math.min(getMaxOffset(), offset + getCardWidth());
            carouselElement.style.transition = 'transform 0.3s ease';
            carouselElement.style.transform = `translateX(-${offset}px)`;
            setTimeout(() => {
                isAnimating = false;
            }, 300);
        }
    });

    let startX = 0;
    let isDragging = false;

    carousel.addEventListener('mousedown', (e) => {
        startX = (e as MouseEvent).pageX - (carousel as HTMLElement).offsetLeft;
        isDragging = true;
    });

    carousel.addEventListener('mouseleave', () => {
        isDragging = false;
    });

    carousel.addEventListener('mouseup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        const x = (e as MouseEvent).pageX - (carousel as HTMLElement).offsetLeft;
        const walk = x - startX;
        if (walk > 50 && offset > 0) {
            offset = Math.max(0, offset - getCardWidth());
            (carousel as HTMLElement).style.transition = 'transform 0.3s ease';
            (carousel as HTMLElement).style.transform = `translateX(-${offset}px)`;
        } else if (walk < -50 && offset < getMaxOffset()) {
            offset = Math.min(getMaxOffset(), offset + getCardWidth());
            (carousel as HTMLElement).style.transition = 'transform 0.3s ease';
            (carousel as HTMLElement).style.transform = `translateX(-${offset}px)`;
        }
    });

    carousel.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        (e as MouseEvent).preventDefault();
    });

    let touchStartX = 0;
    carousel.addEventListener(
        'touchstart',
        (e) => {
            touchStartX = (e as TouchEvent).touches[0].clientX;
        },
        { passive: true }
    );

    carousel.addEventListener(
        'touchend',
        (e) => {
            const touchEndX = (e as TouchEvent).changedTouches[0].clientX;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > 50) {
                if (diff > 0 && offset < getMaxOffset()) {
                    offset = Math.min(getMaxOffset(), offset + getCardWidth());
                    (carousel as HTMLElement).style.transition = 'transform 0.3s ease';
                    (carousel as HTMLElement).style.transform = `translateX(-${offset}px)`;
                } else if (diff < 0 && offset > 0) {
                    offset = Math.max(0, offset - getCardWidth());
                    (carousel as HTMLElement).style.transition = 'transform 0.3s ease';
                    (carousel as HTMLElement).style.transform = `translateX(-${offset}px)`;
                }
            }
        },
        { passive: true }
    );
}
