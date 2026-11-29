import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import apiClient, { setAccessToken, getAccessToken } from '../services/apiClient';

// Helper component to inspect AuthContext state
const TestConsumer = () => {
    const { user, isAuthenticated, isLoading, login, logout } = useAuth();

    if (isLoading) {
        return <div data-testid="loading">Loading...</div>;
    }

    return (
        <div>
            <div data-testid="auth-status">{isAuthenticated ? 'authenticated' : 'unauthenticated'}</div>
            <div data-testid="user-id">{user ? user.id : 'no-user'}</div>
            <button
                data-testid="login-btn"
                onClick={() => login('test@saarthi.ai', 'Secret123!')}
            >
                Login
            </button>
            <button
                data-testid="logout-btn"
                onClick={() => logout()}
            >
                Logout
            </button>
        </div>
    );
};

// Valid JWT mock token with payload: {"sub":"user-uuid-12345","exp":1893456000}
const mockValidToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLXV1aWQtMTIzNDUiLCJleHAiOjE4OTM0NTYwMDB9.validSignature';

describe('AuthContext authentication state lifecycle', () => {
    beforeEach(() => {
        setAccessToken(null);
        localStorage.clear();
        sessionStorage.clear();
        vi.restoreAllMocks();
    });

    afterEach(() => {
        setAccessToken(null);
        vi.restoreAllMocks();
    });

    it('attempts silent /v1/auth/refresh on initial mount and sets authenticated state', async () => {
        const postSpy = vi.spyOn(apiClient, 'post').mockImplementation((url) => {
            if (url === '/v1/auth/refresh') {
                return Promise.resolve({
                    data: { access_token: mockValidToken }
                });
            }
            return Promise.reject(new Error(`Unhandled URL: ${url}`));
        });

        render(
            <AuthProvider>
                <TestConsumer />
            </AuthProvider>
        );

        // Initially shows loading
        expect(screen.getByTestId('loading')).toBeInTheDocument();

        // After mount effect completes:
        await waitFor(() => {
            expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
        });

        // 1. Verifies silent refresh call was made
        expect(postSpy).toHaveBeenCalledWith('/v1/auth/refresh');

        // 2. Verifies user state was populated with decoded sub
        expect(screen.getByTestId('user-id')).toHaveTextContent('user-uuid-12345');

        // 3. Verifies access token is strictly kept in memory and NOT in web storage
        expect(getAccessToken()).toBe(mockValidToken);
        expect(localStorage.getItem('access_token')).toBeNull();
        expect(localStorage.getItem('token')).toBeNull();
        expect(sessionStorage.getItem('access_token')).toBeNull();
        expect(sessionStorage.getItem('token')).toBeNull();
        expect(localStorage.length).toBe(0);
        expect(sessionStorage.length).toBe(0);
    });

    it('handles failed silent refresh gracefully without crashing or throwing', async () => {
        vi.spyOn(apiClient, 'post').mockImplementation((url) => {
            if (url === '/v1/auth/refresh') {
                return Promise.reject(new Error('No active session'));
            }
            return Promise.reject(new Error(`Unhandled URL: ${url}`));
        });

        render(
            <AuthProvider>
                <TestConsumer />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated');
        });

        expect(screen.getByTestId('user-id')).toHaveTextContent('no-user');
        expect(getAccessToken()).toBeNull();
    });

    it('successfully logs in, stores token in memory, and updates user state', async () => {
        // Initial mount refresh fails
        vi.spyOn(apiClient, 'post').mockImplementation((url) => {
            if (url === '/v1/auth/refresh') {
                return Promise.reject(new Error('No active session'));
            }
            if (url === '/v1/auth/login') {
                return Promise.resolve({
                    data: { access_token: mockValidToken, token_type: 'bearer' }
                });
            }
            return Promise.reject(new Error(`Unhandled URL: ${url}`));
        });

        render(
            <AuthProvider>
                <TestConsumer />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated');
        });

        // Click login
        await act(async () => {
            screen.getByTestId('login-btn').click();
        });

        await waitFor(() => {
            expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
        });

        expect(screen.getByTestId('user-id')).toHaveTextContent('user-uuid-12345');
        expect(getAccessToken()).toBe(mockValidToken);

        // Ensure storage was never touched
        expect(localStorage.length).toBe(0);
        expect(sessionStorage.length).toBe(0);
    });

    it('logs out, calls backend logout, and clears in-memory credentials', async () => {
        const logoutSpy = vi.fn().mockResolvedValue({ data: { message: 'Logged out' } });

        vi.spyOn(apiClient, 'post').mockImplementation((url) => {
            if (url === '/v1/auth/refresh') {
                return Promise.resolve({
                    data: { access_token: mockValidToken }
                });
            }
            if (url === '/v1/auth/logout') {
                return logoutSpy();
            }
            return Promise.reject(new Error(`Unhandled URL: ${url}`));
        });

        render(
            <AuthProvider>
                <TestConsumer />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
        });

        // Click logout
        await act(async () => {
            screen.getByTestId('logout-btn').click();
        });

        await waitFor(() => {
            expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated');
        });

        expect(logoutSpy).toHaveBeenCalled();
        expect(screen.getByTestId('user-id')).toHaveTextContent('no-user');
        expect(getAccessToken()).toBeNull();
    });

    it('resets authentication state when global auth:logout window event is dispatched', async () => {
        vi.spyOn(apiClient, 'post').mockImplementation((url) => {
            if (url === '/v1/auth/refresh') {
                return Promise.resolve({
                    data: { access_token: mockValidToken }
                });
            }
            return Promise.reject(new Error(`Unhandled URL: ${url}`));
        });

        render(
            <AuthProvider>
                <TestConsumer />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
        });

        // Simulate global auth:logout broadcast from apiClient interceptor
        act(() => {
            window.dispatchEvent(new Event('auth:logout'));
        });

        await waitFor(() => {
            expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated');
        });

        expect(screen.getByTestId('user-id')).toHaveTextContent('no-user');
    });
});
