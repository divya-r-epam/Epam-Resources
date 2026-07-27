/**
 * Application error codes and typed errors.
 */

export const ERROR_CODES = {
    DATA_LOAD_FAILED: 'DATA_LOAD_FAILED',
    REQUEST_TIMEOUT: 'REQUEST_TIMEOUT',
    INVALID_JSON: 'INVALID_JSON',
    NETWORK_ERROR: 'NETWORK_ERROR',
    CHAT_REQUEST_FAILED: 'CHAT_REQUEST_FAILED',
    CHAT_SERVER_ERROR: 'CHAT_SERVER_ERROR',
    CHAT_EMPTY_RESPONSE: 'CHAT_EMPTY_RESPONSE',
    CHAT_INVALID_REQUEST: 'CHAT_INVALID_REQUEST',
    CHAT_CONFIGURATION_ERROR: 'CHAT_CONFIGURATION_ERROR',
    STORAGE_READ_FAILED: 'STORAGE_READ_FAILED',
    STORAGE_WRITE_FAILED: 'STORAGE_WRITE_FAILED',
    STORAGE_REMOVE_FAILED: 'STORAGE_REMOVE_FAILED',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export class AppError extends Error {
    constructor(
        public readonly code: ErrorCode,
        message: string,
        public readonly cause?: unknown
    ) {
        super(message);
        this.name = 'AppError';
    }
}

export function getErrorCode(error: unknown): ErrorCode | undefined {
    return error instanceof AppError ? error.code : undefined;
}

export function getErrorMessage(
    error: unknown,
    fallback = 'Something went wrong. Please try again.'
): string {
    return error instanceof Error && error.message ? error.message : fallback;
}
