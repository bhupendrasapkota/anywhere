import apiClient, { setTokens, clearTokens } from '../api/client';
import { endpoints } from '../api/endpoints';
import {
    ApiResponse,
    LoginResponse,
    RegisterResponse,
    RefreshTokenResponse,
    CurrentUserResponse,
    VerifyEmailResponse,
} from '../types';
import { LoginRequest, RegisterRequest, ResetPasswordRequest } from '../types';

// ============================================================================
// AUTH SERVICE
// ============================================================================

export const authService = {
    /**
     * Register a new user
     */
    register: async (data: RegisterRequest): Promise<RegisterResponse> => {
        const response = await apiClient.post<RegisterResponse>(endpoints.auth.register, data);
        return response.data;
    },

    /**
     * Login user
     */
    login: async (data: LoginRequest): Promise<LoginResponse> => {
        const response = await apiClient.post<LoginResponse>(endpoints.auth.login, data);
        if (response.data.data?.tokens) {
            await setTokens(response.data.data.tokens.accessToken, response.data.data.tokens.refreshToken);
        }
        return response.data;
    },

    /**
     * Logout user
     */
    logout: async (): Promise<void> => {
        try {
            await apiClient.post(endpoints.auth.logout);
        } finally {
            await clearTokens();
        }
    },

    /**
     * Get current user
     */
    me: async (): Promise<CurrentUserResponse> => {
        const response = await apiClient.get<CurrentUserResponse>(endpoints.auth.me);
        return response.data;
    },

    /**
     * Send forgot password email
     */
    forgotPassword: async (email: string): Promise<ApiResponse> => {
        const response = await apiClient.post<ApiResponse>(endpoints.auth.forgotPassword, { email });
        return response.data;
    },

    /**
     * Reset password with code
     */
    resetPassword: async (data: ResetPasswordRequest): Promise<ApiResponse> => {
        const response = await apiClient.post<ApiResponse>(endpoints.auth.resetPassword, data);
        return response.data;
    },

    /**
     * Verify email with code
     */
    verifyEmail: async (code: string): Promise<VerifyEmailResponse> => {
        const response = await apiClient.post<VerifyEmailResponse>(endpoints.auth.verifyEmail, { code });
        return response.data;
    },

    /**
     * Change password (authenticated)
     */
    changePassword: async (currentPassword: string, newPassword: string): Promise<ApiResponse> => {
        const response = await apiClient.post<ApiResponse>(endpoints.auth.changePassword, {
            currentPassword,
            newPassword,
        });
        return response.data;
    },

    /**
     * Resend verification email
     */
    resendVerification: async (email: string): Promise<ApiResponse> => {
        const response = await apiClient.post<ApiResponse>(endpoints.auth.resendVerification, { email });
        return response.data;
    },

    /**
     * Refresh access token
     */
    refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
        const response = await apiClient.post<RefreshTokenResponse>(endpoints.auth.refresh, { refreshToken });
        if (response.data.data?.tokens) {
            await setTokens(response.data.data.tokens.accessToken, response.data.data.tokens.refreshToken);
        }
        return response.data;
    },
};
