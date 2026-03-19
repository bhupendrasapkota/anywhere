// ============================================================================
// HTTP STATUS CODES
// ============================================================================

export const HttpStatus = {
    // Success
    OK: 200,
    CREATED: 201,

    // Client Errors
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    TOO_MANY_REQUESTS: 429,

    // Server Errors
    INTERNAL_SERVER_ERROR: 500,
} as const;

export type HttpStatusCode = (typeof HttpStatus)[keyof typeof HttpStatus];

// ============================================================================
// ERROR PATTERNS (for detecting specific error types from messages)
// ============================================================================

export const ErrorPatterns = {
    // Auth related
    EMAIL_NOT_VERIFIED: 'verify',
    SESSION_EXPIRED: 'session expired',
    TOKEN_EXPIRED: 'token expired',
    TOKEN_INVALID: 'invalid token',
    INVALID_CREDENTIALS: 'invalid credentials',

    // Resource related
    ALREADY_EXISTS: 'already exists',
    NOT_FOUND: 'not found',
    VALIDATION_FAILED: 'validation failed',

    // File related
    FILE_TOO_LARGE: 'file too large',
    TOO_MANY_FILES: 'too many files',

    // Network
    NETWORK_ERROR: 'ERR_NETWORK',
} as const;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Check if error requires email verification redirect
 */
export const isEmailVerificationRequired = (statusCode?: number, message?: string): boolean => {
    return statusCode === HttpStatus.FORBIDDEN &&
        (message?.toLowerCase().includes(ErrorPatterns.EMAIL_NOT_VERIFIED) ?? false);
};

/**
 * Check if error is due to unauthorized access (invalid/expired token)
 */
export const isUnauthorized = (statusCode?: number): boolean => {
    return statusCode === HttpStatus.UNAUTHORIZED;
};

/**
 * Check if error is rate limiting
 */
export const isRateLimited = (statusCode?: number): boolean => {
    return statusCode === HttpStatus.TOO_MANY_REQUESTS;
};

/**
 * Check if resource not found
 */
export const isNotFound = (statusCode?: number): boolean => {
    return statusCode === HttpStatus.NOT_FOUND;
};

/**
 * Check if duplicate resource (e.g., email already exists)
 */
export const isConflict = (statusCode?: number): boolean => {
    return statusCode === HttpStatus.CONFLICT;
};

/**
 * Check if validation error
 */
export const isValidationError = (statusCode?: number, message?: string): boolean => {
    return statusCode === HttpStatus.BAD_REQUEST &&
        (message?.toLowerCase().includes(ErrorPatterns.VALIDATION_FAILED) ?? false);
};

/**
 * Check if network error
 */
export const isNetworkError = (errorCode?: string): boolean => {
    return errorCode === ErrorPatterns.NETWORK_ERROR;
};

/**
 * Get user-friendly error message
 */
export const getErrorMessage = (
    statusCode?: number,
    serverMessage?: string,
    errorCode?: string
): string => {
    // Network error
    if (isNetworkError(errorCode)) {
        return 'Network error - please check your connection';
    }

    // Rate limited
    if (isRateLimited(statusCode)) {
        return 'Too many requests - please try again later';
    }

    // Use server message if available
    if (serverMessage) {
        return serverMessage;
    }

    // Default messages by status code
    switch (statusCode) {
        case HttpStatus.BAD_REQUEST:
            return 'Invalid request';
        case HttpStatus.UNAUTHORIZED:
            return 'Please login to continue';
        case HttpStatus.FORBIDDEN:
            return 'You do not have permission';
        case HttpStatus.NOT_FOUND:
            return 'Resource not found';
        case HttpStatus.CONFLICT:
            return 'Resource already exists';
        case HttpStatus.INTERNAL_SERVER_ERROR:
            return 'Something went wrong - please try again';
        default:
            return 'An error occurred';
    }
};
