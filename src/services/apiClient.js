import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Important for sending/receiving HttpOnly cookies (refresh token)
    headers: {
        'Content-Type': 'application/json'
    }
});

// We store the access token in memory
let accessToken = null;

export const setAccessToken = (token) => {
    accessToken = token;
};

export const getAccessToken = () => {
    return accessToken;
};

// Request interceptor to attach the access token
apiClient.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle silent refresh on 401
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        
        // Prevent infinite loop if the refresh endpoint itself returns 401
        if (error.response?.status === 401 && originalRequest.url !== '/v1/auth/refresh' && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                // Attempt to refresh the token using the HttpOnly cookie
                const response = await axios.post(
                    `${API_BASE_URL}/v1/auth/refresh`,
                    {},
                    { withCredentials: true }
                );
                
                const newAccessToken = response.data.access_token;
                setAccessToken(newAccessToken);
                
                // Retry the original request with new token
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return apiClient(originalRequest);
            } catch (refreshError) {
                // Refresh failed (e.g., refresh token expired or revoked)
                setAccessToken(null);
                // Optionally dispatch a custom event to force UI logout
                window.dispatchEvent(new Event('auth:logout'));
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;
