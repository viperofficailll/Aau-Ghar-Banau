import React from "react";
import { toast } from "react-toastify";

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  errors?: Array<{ field: string; message: string }>;
  requestId?: string;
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
          code: "BAD_REQUEST",
          errors: data?.errors || [],
          requestId: data?.requestId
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
      
      case 408:
        return {
          message: "Request timed out. Please try again.",
          status,
          code: "REQUEST_TIMEOUT"
        };
      
      case 409:
        return {
          message: data?.message || "Conflict occurred. The resource may already exist.",
          status,
          code: "CONFLICT",
          errors: data?.errors || []
        };
      
      case 413:
        return {
          message: "File too large. Please use a smaller file.",
          status,
          code: "PAYLOAD_TOO_LARGE"
        };
      
      case 422:
        return {
          message: data?.message || "Validation failed. Please check your input.",
          status,
          code: "VALIDATION_ERROR",
          errors: data?.errors || []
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
          code: "SERVER_ERROR",
          requestId: data?.requestId
        };
      
      case 502:
        return {
          message: "Bad gateway. The server is temporarily unavailable.",
          status,
          code: "BAD_GATEWAY"
        };
      
      case 503:
        return {
          message: "Service temporarily unavailable. Please try again later.",
          status,
          code: "SERVICE_UNAVAILABLE"
        };
      
      case 504:
        return {
          message: "Gateway timeout. The request took too long to process.",
          status,
          code: "GATEWAY_TIMEOUT"
        };
      
      case 507:
        return {
          message: "Storage space full. Please try again later.",
          status,
          code: "INSUFFICIENT_STORAGE"
        };
      
      default:
        return {
          message: data?.message || `An unexpected error occurred (${status})`,
          status,
          code: "UNKNOWN_ERROR",
          requestId: data?.requestId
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
    
    if ((apiError.status === 422 || apiError.status === 400) && apiError.errors) {
      // Return field-specific validation errors
      const fieldErrors: Record<string, string> = {};
      apiError.errors.forEach(err => {
        fieldErrors[err.field] = err.message;
      });
      return fieldErrors;
    }
    
    // Return general error
    return { general: apiError.message };
  }

  static showErrorToast(error: any): void {
    const apiError = this.handleApiError(error);
    
    // Add request ID to error message if available
    let message = apiError.message;
    if (apiError.requestId) {
      message += ` (Request ID: ${apiError.requestId})`;
    }
    
    toast.error(message);
  }

  static isNetworkError(error: any): boolean {
    return !error.response || error.code === "NETWORK_ERROR";
  }

  static isAuthError(error: any): boolean {
    return error.response?.status === 401;
  }

  static isValidationError(error: any): boolean {
    return error.response?.status === 422 || error.response?.status === 400;
  }

  static isRetryableError(error: any): boolean {
    const status = error.response?.status;
    
    // Network errors are retryable
    if (this.isNetworkError(error)) {
      return true;
    }
    
    // Server errors (5xx) are retryable
    if (status >= 500) {
      return true;
    }
    
    // Specific client errors that are retryable
    if (status === 408 || status === 429) {
      return true;
    }
    
    return false;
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

    return this.isRetryableError(error);
  }

  static async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    onRetry?: (error: any, attempt: number) => void
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt === maxRetries || !this.shouldRetry(error, attempt)) {
          throw error;
        }
        
        // Call retry callback if provided
        if (onRetry) {
          onRetry(error, attempt + 1);
        }
        
        // Wait before retrying
        const delay = this.getRetryDelay(attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError;
  }

  static createRetryableToast(error: any, retryFn: () => void): void {
    const apiError = this.handleApiError(error);
    
    if (this.isRetryableError(error)) {
      toast.error(
        <div>
          <div>{apiError.message}</div>
          <button
            onClick={retryFn}
            className="mt-2 px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
          >
            Retry
          </button>
        </div>,
        {
          autoClose: false,
          closeOnClick: false,
        }
      );
    } else {
      this.showErrorToast(error);
    }
  }

  static handleConnectionError(): void {
    toast.error(
      <div>
        <div>Connection lost. Please check your internet connection.</div>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
        >
          Reload Page
        </button>
      </div>,
      {
        autoClose: false,
        closeOnClick: false,
      }
    );
  }
}

export default ErrorHandler;