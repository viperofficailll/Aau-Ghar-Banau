import { AxiosError } from 'axios';

/**
 * Transform API errors into user-friendly Nepali messages
 */
export function handleApiError(error: AxiosError): string {
  // Network error - cannot connect to server
  if (!error.response) {
    return 'सर्भर जडान गर्न सकिएन (Cannot connect to server)';
  }

  // Timeout error
  if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
    return 'समय समाप्त भयो (Request timed out)';
  }

  const status = error.response.status;
  const data = error.response.data as any;

  // HTTP 500 - Server error
  if (status === 500) {
    return 'सर्भर त्रुटि (Server error)';
  }

  // HTTP 400 - Display backend error message
  if (status === 400 && data?.error) {
    return data.error;
  }

  // Default error message
  return 'त्रुटि भयो (An error occurred)';
}
