/**
 * General-purpose helper functions.
 */
import { FETCH } from '../config/constants.js';
import { AppError, ERROR_CODES } from './errors.js';

/**
 * Normalizes filter text for case-insensitive comparison.
 */
export function normalizeFilterText(value: string | number | null | undefined): string {
    return String(value || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

/**
 * Fetches JSON with timeout and retry logic.
 */
export async function fetchJSON<T = unknown>(
    url: string,
    options: { timeout?: number; retries?: number } = {}
): Promise<T> {
    const { timeout = FETCH.DEFAULT_TIMEOUT, retries = FETCH.DEFAULT_RETRIES } = options;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
            throw new AppError(
                ERROR_CODES.DATA_LOAD_FAILED,
                `Failed to load ${url} (HTTP ${response.status})`
            );
        }

        return (await response.json()) as T;
    } catch (error) {
        if (retries > 0) {
            console.warn(
                `[${error instanceof AppError ? error.code : ERROR_CODES.NETWORK_ERROR}] ` +
                    `Request failed for ${url}; retrying (${retries} attempts left)`
            );
            return fetchJSON<T>(url, { ...options, retries: retries - 1 });
        }

        if (error instanceof DOMException && error.name === 'AbortError') {
            throw new AppError(
                ERROR_CODES.REQUEST_TIMEOUT,
                `Request timed out while loading ${url}`,
                error
            );
        }

        if (error instanceof AppError) throw error;

        throw new AppError(ERROR_CODES.NETWORK_ERROR, `Could not load ${url}`, error);
    } finally {
        clearTimeout(timeoutId);
    }
}
