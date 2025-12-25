import { toast } from "react-toastify";

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export class ErrorHandler {
  static handleApiError(error: any): ApiError {
    // Network error
    if (!error.response) {
      return {
        message: "Network error. Please check your internet connection and try again.",
        status: 0,
        code: "NETWORK_ERROR"
      };
    }

    // Server error with response
    const status = error.response.status;
    const data = error.response.data;

    switch (status) {
      case 400:
        return {
          message: data?.message || "Invalid request. Please check your input and try again.",
          status,
          code: "BAD_REQUEST"
        };
      
      case 401:
        return {
          message: "Authentication failed. Please log in again.",
          status,
          code: "UNAUTHORIZED"
        };
      
      case 403:
        return {
          message: "You don't have permission to perform this action.",
          status,
          code: "FORBIDDEN"
        };
      
      case 404:
        return {
          message: "The requested resource was not found.",
          status,
          code: "NOT_FOUND"
        };
      
      case 409:
        return {
          message: data?.message || "Conflict occurred. The resource may already exist.",
          status,
          code: "CONFLICT"
        };
      
      case 422:
        return {
          message: data?.message || "Validation failed. Please check your input.",
          status,
          code: "VALIDATION_ERROR"
        };
      
      case 429:
        return {
          message: "Too many requests. Please wait a moment and try again.",
          status,
          code: "RATE_LIMIT"
        };
      
      case 500:
        return {
          message: "Server error occurred. Please try again later.",
          status,
          code: "SERVER_ERROR"
        };
      
      case 502:
      case 503:
      case 504:
        return {
          message: "Service temporarily unavailable. Please try again later.",
          status,
          code: "SERVICE_UNAVAILABLE"
        };
      
      default:
        return {
          message: data?.message || `An unexpected error occurred (${status})`,
          status,
          code: "UNKNOWN_ERROR"
        };
    }
  }

  static handleAuthError(error: any): void {
    const apiError = this.handleApiError(error);
    
    if (apiError.status === 401) {
      // Clear authentication data
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("isLoggedIn");
      
      // Dispatch auth change event
      window.dispatchEvent(new Event("auth-change"));
      
      // Show error message
      toast.error("Your session has expired. Please log in again.");
      
      // Redirect to login after a short delay
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } else {
      toast.error(apiError.message);
    }
  }

  static handleValidationError(error: any): Record<string, string> {
    const apiError = this.handleApiError(error);
    
    if (apiError.status === 422 && error.response?.data?.errors) {
      // Return field-specific validation errors
      return error.response.data.errors;
    }
    
    // Return general error
    return { general: apiError.message };
  }

  static showErrorToast(error: any): void {
    const apiError = this.handleApiError(error);
    toast.error(apiError.message);
  }

  static isNetworkError(error: any): boolean {
    return !error.response || error.code === "NETWORK_ERROR";
  }

  static isAuthError(error: any): boolean {
    return error.response?.status === 401;
  }

  static isValidationError(error: any): boolean {
    return error.response?.status === 422;
  }

  static getRetryDelay(attemptIndex: number): number {
    // Exponential backoff with jitter
    const baseDelay = 1000;
    const maxDelay = 30000;
    const exponentialDelay = baseDelay * Math.pow(2, attemptIndex);
    const jitter = Math.random() * 1000;
    
    return Math.min(exponentialDelay + jitter, maxDelay);
  }

  static shouldRetry(error: any, attemptIndex: number): boolean {
    const maxRetries = 3;
    
    if (attemptIndex >= maxRetries) {
      return false;
    }

    // Don't retry client errors (4xx) except for 408, 429
    const status = error.response?.status;
    if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
      return false;
    }

    // Retry network errors and server errors
    return this.isNetworkError(error) || status >= 500;
  }
}

export default ErrorHandler;