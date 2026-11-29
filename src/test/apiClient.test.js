import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import axios from 'axios';
import apiClient, { setAccessToken, getAccessToken } from '../services/apiClient';

describe('apiClient authentication mechanics', () => {
    let originalAdapter;

    beforeEach(() => {
        setAccessToken(null);
        localStorage.clear();
        sessionStorage.clear();
        vi.restoreAllMocks();
        originalAdapter = apiClient.defaults.adapter;
    });

    afterEach(() => {
        setAccessToken(null);
        vi.restoreAllMocks();
        apiClient.defaults.adapter = originalAdapter;
    });

    it('manages access token strictly in-memory without touching web storage', () => {
        const testToken = 'in-memory-token-123';
        setAccessToken(testToken);

        expect(getAccessToken()).toBe(testToken);
        expect(localStorage.getItem('accessToken')).toBeNull();
        expect(localStorage.getItem('token')).toBeNull();
        expect(sessionStorage.getItem('accessToken')).toBeNull();
        expect(sessionStorage.getItem('token')).toBeNull();
        expect(localStorage.length).toBe(0);
        expect(sessionStorage.length).toBe(0);
    });

    it('attaches the access token as a Bearer token to outgoing request headers', async () => {
        setAccessToken('bearer-token-abc');

        // Execute request interceptor on a sample config
        const requestInterceptor = apiClient.interceptors.request.handlers[0];
        const config = { headers: {} };
        const resultConfig = await requestInterceptor.fulfilled(config);

        expect(resultConfig.headers.Authorization).toBe('Bearer bearer-token-abc');
    });

    it('does not attach Authorization header when no access token is present', async () => {
        setAccessToken(null);

        const requestInterceptor = apiClient.interceptors.request.handlers[0];
        const config = { headers: {} };
        const resultConfig = await requestInterceptor.fulfilled(config);

        expect(resultConfig.headers.Authorization).toBeUndefined();
    });

    it('intercepts a 401 response, calls /auth/refresh, updates token, and retries the original request', async () => {
        const responseInterceptor = apiClient.interceptors.response.handlers[0];
        const newAccessToken = 'new-refreshed-token-456';

        // Mock axios.post for the refresh endpoint call inside the interceptor
        const axiosPostSpy = vi.spyOn(axios, 'post').mockResolvedValueOnce({
            data: { access_token: newAccessToken }
        });

        // Mock apiClient adapter for re-invoking the original request
        const mockAdapter = vi.fn().mockImplementation(async (cfg) => ({
            data: { success: true },
            status: 200,
            statusText: 'OK',
            headers: {},
            config: cfg
        }));
        apiClient.defaults.adapter = mockAdapter;

        const originalRequest = {
            url: '/v1/profile/me',
            headers: {},
            _retry: false
        };

        const error = {
            response: { status: 401 },
            config: originalRequest
        };

        const result = await responseInterceptor.rejected(error);

        // 1. Verifies /auth/refresh was called with withCredentials: true (for HttpOnly cookie)
        expect(axiosPostSpy).toHaveBeenCalledWith(
            'http://localhost:8000/api/v1/auth/refresh',
            {},
            { withCredentials: true }
        );

        // 2. Verifies in-memory access token was updated
        expect(getAccessToken()).toBe(newAccessToken);

        // 3. Verifies original request was retried with new token and _retry set to true
        expect(originalRequest._retry).toBe(true);
        expect(originalRequest.headers.Authorization).toBe(`Bearer ${newAccessToken}`);
        expect(result.data).toEqual({ success: true });
        expect(result.status).toBe(200);
    });

    it('clears access token and dispatches auth:logout event when refresh fails', async () => {
        const responseInterceptor = apiClient.interceptors.response.handlers[0];
        setAccessToken('expired-token');

        // Mock axios.post to fail (e.g., refresh token expired or revoked)
        vi.spyOn(axios, 'post').mockRejectedValueOnce(new Error('Refresh failed'));

        const logoutEventSpy = vi.fn();
        window.addEventListener('auth:logout', logoutEventSpy);

        const originalRequest = {
            url: '/v1/dashboard/summary',
            headers: {},
            _retry: false
        };

        const error = {
            response: { status: 401 },
            config: originalRequest
        };

        await expect(responseInterceptor.rejected(error)).rejects.toThrow('Refresh failed');

        // Token cleared from memory
        expect(getAccessToken()).toBeNull();

        // Custom auth:logout window event dispatched
        expect(logoutEventSpy).toHaveBeenCalledTimes(1);

        window.removeEventListener('auth:logout', logoutEventSpy);
    });

    it('prevents infinite retry loop when the refresh endpoint itself returns 401', async () => {
        const responseInterceptor = apiClient.interceptors.response.handlers[0];
        const axiosPostSpy = vi.spyOn(axios, 'post');

        const refreshRequest = {
            url: '/v1/auth/refresh',
            headers: {},
            _retry: false
        };

        const error = {
            response: { status: 401 },
            config: refreshRequest
        };

        // Should reject immediately without calling refresh again
        await expect(responseInterceptor.rejected(error)).rejects.toEqual(error);
        expect(axiosPostSpy).not.toHaveBeenCalled();
    });

    it('prevents infinite retry loop when a request has already been retried once (_retry = true)', async () => {
        const responseInterceptor = apiClient.interceptors.response.handlers[0];
        const axiosPostSpy = vi.spyOn(axios, 'post');

        const alreadyRetriedRequest = {
            url: '/v1/profile/me',
            headers: {},
            _retry: true // Already retried once
        };

        const error = {
            response: { status: 401 },
            config: alreadyRetriedRequest
        };

        // Should reject immediately without calling refresh again
        await expect(responseInterceptor.rejected(error)).rejects.toEqual(error);
        expect(axiosPostSpy).not.toHaveBeenCalled();
    });
});
