import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import apiClient, { setAccessToken } from '../services/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Try to silently refresh token on initial load
    useEffect(() => {
        const initializeAuth = async () => {
            try {
                const response = await apiClient.post('/v1/auth/refresh');
                const token = response.data.access_token;
                setAccessToken(token);
                const decoded = jwtDecode(token);
                setUser({ id: decoded.sub }); // Basic user info, fetch full profile if needed
                setIsAuthenticated(true);
            } catch (err) {
                console.log('No valid session found');
            } finally {
                setIsLoading(false);
            }
        };

        initializeAuth();

        // Listen for forced logouts from the interceptor
        const handleLogout = () => {
            setUser(null);
            setIsAuthenticated(false);
        };
        window.addEventListener('auth:logout', handleLogout);
        return () => window.removeEventListener('auth:logout', handleLogout);
    }, []);

    const login = async (email, password) => {
        const response = await apiClient.post('/v1/auth/login', { email, password });
        const token = response.data.access_token;
        setAccessToken(token);
        const decoded = jwtDecode(token);
        setUser({ id: decoded.sub });
        setIsAuthenticated(true);
        return response.data;
    };

    const register = async (fullName, email, password) => {
        const response = await apiClient.post('/v1/auth/register', { full_name: fullName, email, password });
        return response.data;
    };

    const logout = async () => {
        try {
            await apiClient.post('/v1/auth/logout');
        } catch (err) {
            console.error('Logout error', err);
        } finally {
            setAccessToken(null);
            setUser(null);
            setIsAuthenticated(false);
        }
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
