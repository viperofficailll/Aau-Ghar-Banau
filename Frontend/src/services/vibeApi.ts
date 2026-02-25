import axios, { type AxiosInstance } from "axios";

/**
 * VIBE API Service
 * 
 * This service provides communication with the VIBE Python Flask backend
 * for AI blueprint operations (Generate, Classify, Recommend).
 * 
 * Base URL: Configured via VITE_VIBE_API_BASE_URL environment variable
 * Default: http://localhost:5000
 * Timeout: 30 seconds for all requests
 */

// Get base URL from environment variable or use default
const VIBE_API_BASE_URL = 
  import.meta.env.VITE_VIBE_API_BASE_URL || "http://localhost:5000";

/**
 * Create Axios instance with base configuration
 */
const vibeApiClient: AxiosInstance = axios.create({
  baseURL: VIBE_API_BASE_URL,
  timeout: 30000, // 30-second timeout
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request interceptor for logging
 */
vibeApiClient.interceptors.request.use(
  (config) => {
    console.log(`[VIBE API Request] ${config.method?.toUpperCase()} ${config.url}`, {
      params: config.params,
      data: config.data,
    });
    return config;
  },
  (error) => {
    console.error("[VIBE API Request Error]", error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor for logging
 */
vibeApiClient.interceptors.response.use(
  (response) => {
    console.log(`[VIBE API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
      status: response.status,
      data: response.data,
    });
    return response;
  },
  (error) => {
    console.error("[VIBE API Response Error]", {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.message,
      data: error.response?.data,
    });
    return Promise.reject(error);
  }
);

export default vibeApiClient;
