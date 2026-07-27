/**
 * DOM query helpers and timing utilities.
 */

export const $ = <T extends Element = Element>(
    sel: string,
    ctx: Document | Element = document
): T | null => ctx.querySelector(sel);

export const $$ = <T extends Element = Element>(
    sel: string,
    ctx: Document | Element = document
): T[] => Array.from(ctx.querySelectorAll(sel));

export function debounce<Args extends unknown[]>(
    fn: (...args: Args) => void,
    ms: number = 300
): (...args: Args) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return (...args: Args) => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), ms);
    };
}

export function throttle<Args extends unknown[]>(
    fn: (...args: Args) => void,
    ms: number = 100
): (...args: Args) => void {
    let last = 0;

    return (...args: Args) => {
        const now = Date.now();
        if (now - last >= ms) {
            last = now;
            fn(...args);
        }
    };
}
