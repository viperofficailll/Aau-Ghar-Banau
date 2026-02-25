import axios, { type AxiosInstance } from 'axios';
import type {
  GenerateParams,
  RecommendParams,
  GenerateApiResponse,
  ClassifyApiResponse,
  RecommendApiResponse,
  HealthResponse,
} from '../types/ai';

// Base URL from environment variable with default fallback
const BASE_URL = import.meta.env.VITE_AI_API_URL || 'http://localhost:5000';

// Create axios instance with base configuration
const aiApiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
aiApiClient.interceptors.request.use(
  (config) => {
    console.log(`[AI API Request] ${config.method?.toUpperCase()} ${config.url}`, config.data);
    return config;
  },
  (error) => {
    console.error('[AI API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor for logging
aiApiClient.interceptors.response.use(
  (response) => {
    console.log(`[AI API Response] ${response.config.url}`, response.data);
    return response;
  },
  (error) => {
    console.error('[AI API Response Error]', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// API Service Methods
export const aiApi = {
  /**
   * Generate blueprint image from parameters using GAN model
   */
  async generate(params: GenerateParams): Promise<GenerateApiResponse> {
    const response = await aiApiClient.post<GenerateApiResponse>('/api/generate', params);
    return response.data;
  },

  /**
   * Classify uploaded blueprint image to predict house features
   */
  async classify(imageFile: File): Promise<ClassifyApiResponse> {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await aiApiClient.post<ClassifyApiResponse>('/api/classify', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Recommend similar blueprints based on parameters using KNN algorithm
   */
  async recommend(params: RecommendParams): Promise<RecommendApiResponse> {
    const response = await aiApiClient.post<RecommendApiResponse>('/api/recommend', params);
    return response.data;
  },

  /**
   * Check backend health status
   */
  async health(): Promise<HealthResponse> {
    const response = await aiApiClient.get<HealthResponse>('/api/health');
    return response.data;
  },
};

export default aiApiClient;
