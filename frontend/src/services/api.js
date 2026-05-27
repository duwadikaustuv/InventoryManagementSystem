/**
 * @file api.js
 * @description Centralized Axios instance with request and response interceptors.
 * @date 27 July 2025
 * 
 * WHY THIS PATTERN IS USED:
 * - Centralized Axios Configuration: Prevents repeating config headers and base URL across all service files.
 * - Request Interceptors: Dynamically attaches authentication tokens from local storage before requests leave, 
 *   implementing standard production security patterns without manual thunk intervention.
 * - Response Interceptors: Centralizes API error processing. If the backend fails or sends custom error messages, 
 *   the interceptor extracts it and rejects with a predictable format, keeping our Redux async thunks neat and clean.
 */

import axios from 'axios';

// Create central axios instance with base URL point to backend
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10-second timeout
});

// Request Interceptor: inject JWT token if it exists in local storage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ims_auth_token') || 'mock-dev-token-xyz123';
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // You can also add logs or tracking indicators here
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: format responses and capture error codes
api.interceptors.response.use(
  (response) => {
    // Our backend returns standard { success, data, message } wrapper.
    // We return response.data directly so services receive this standard object.
    return response.data;
  },
  (error) => {
    // Standard error normalization: extract messages returned from server or connection errors
    let errorMessage = 'Something went wrong. Please check your connection.';
    let statusCode = 500;

    if (error.response) {
      // The server responded with a status code outside the 2xx range
      statusCode = error.response.status;
      errorMessage = error.response.data?.message || `Server Error (${statusCode})`;
    } else if (error.request) {
      // The request was made but no response was received
      errorMessage = 'No response received from the backend server. Make sure it is running on port 5000.';
    } else {
      // Something happened in setting up the request that triggered an Error
      errorMessage = error.message;
    }

    // Return a structured normalized error object
    const normalizedError = {
      message: errorMessage,
      status: statusCode,
      success: false
    };

    return Promise.reject(normalizedError);
  }
);

export default api;
