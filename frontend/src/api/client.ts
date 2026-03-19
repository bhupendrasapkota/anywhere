import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants/config';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Storage keys
const ACCESS_TOKEN_KEY = '@funcircle/accessToken';
const REFRESH_TOKEN_KEY = '@funcircle/refreshToken';

// Logout callback - set by AuthContext
let logoutCallback: (() => void) | null = null;

/**
 * Set callback to be called when user needs to be logged out
 * (e.g., when refresh token is invalid)
 */
export const setLogoutCallback = (callback: () => void): void => {
    logoutCallback = callback;
};

// Token management
export const getAccessToken = async (): Promise<string | null> => {
    try {
        return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
    } catch (error) {
        console.error('Error getting access token:', error);
        return null;
    }
};

export const getRefreshToken = async (): Promise<string | null> => {
    try {
        return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
    } catch (error) {
        console.error('Error getting refresh token:', error);
        return null;
    }
};

export const setTokens = async (accessToken: string, refreshToken: string): Promise<void> => {
    try {
        await AsyncStorage.multiSet([
            [ACCESS_TOKEN_KEY, accessToken],
            [REFRESH_TOKEN_KEY, refreshToken],
        ]);
    } catch (error) {
        console.error('Error saving tokens:', error);
        throw error;
    }
};

export const clearTokens = async (): Promise<void> => {
    try {
        await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
    } catch (error) {
        console.error('Error clearing tokens:', error);
    }
};

// Request interceptor - add auth token
apiClient.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        const token = await getAccessToken();
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

// Response interceptor - handle token refresh
let isRefreshing = false;
let failedQueue: Array<{
    resolve: (value: AxiosResponse) => void;
    reject: (error: Error) => void;
}> = [];

const processQueue = (error: Error | null, response: AxiosResponse | null = null): void => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else if (response) {
            prom.resolve(response);
        }
    });
    failedQueue = [];
};

/**
 * Handle logout when refresh fails
 */
const handleLogout = async (): Promise<void> => {
    await clearTokens();
    if (logoutCallback) {
        logoutCallback();
    }
};

apiClient.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
        // Handle network errors
        if (!error.response) {
            return Promise.reject(new Error('Network error. Please check your connection.'));
        }

        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // If no config (should not happen), reject
        if (!originalRequest) {
            return Promise.reject(error);
        }

        // If 401 and not already retrying
        if (error.response.status === 401 && !originalRequest._retry) {
            // Check if this is a login/register request - don't refresh for these
            const isAuthRoute = originalRequest.url?.includes('/auth/login') ||
                originalRequest.url?.includes('/auth/register') ||
                originalRequest.url?.includes('/auth/refresh');

            if (isAuthRoute) {
                return Promise.reject(error);
            }

            if (isRefreshing) {
                // Wait for token refresh to complete
                return new Promise<AxiosResponse>((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then((_response: AxiosResponse) => {
                    // Retry with new token
                    return apiClient(originalRequest);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const refreshToken = await getRefreshToken();

                if (!refreshToken) {
                    throw new Error('No refresh token available');
                }

                // Use a separate axios instance to avoid interceptor loop
                const response = await axios.post(`${API_URL}/auth/refresh`, {
                    refreshToken,
                });

                // Check response structure
                if (!response.data?.tokens?.accessToken || !response.data?.tokens?.refreshToken) {
                    throw new Error('Invalid refresh response');
                }

                const { accessToken, refreshToken: newRefreshToken } = response.data.tokens;
                await setTokens(accessToken, newRefreshToken);

                // Update original request with new token
                if (originalRequest.headers) {
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                }

                // Process queued requests
                processQueue(null, { data: null } as AxiosResponse);

                // Retry original request
                return apiClient(originalRequest);
            } catch (refreshError) {
                // Process queue with error
                processQueue(refreshError as Error, null);

                // Clear tokens and logout
                await handleLogout();

                return Promise.reject(new Error('Session expired. Please login again.'));
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
