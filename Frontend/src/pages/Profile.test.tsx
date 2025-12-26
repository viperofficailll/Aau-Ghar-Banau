import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Profile from './Profile'
import * as apiService from '../services/apiService'

// Mock the API service
vi.mock('../services/apiService')

// Mock react-router-dom hooks
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </QueryClientProvider>
  )
}

describe('Profile Page Back Button Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock authenticated user
    vi.mocked(localStorage.getItem).mockImplementation((key) => {
      if (key === 'token') return 'mock-token'
      if (key === 'user') return JSON.stringify({ _id: 'user-123' })
      return null
    })
  })

  describe('Back Button Rendering', () => {
    it('should render back button with correct Nepali text', async () => {
      // Mock successful API response
      const mockUserResponse = {
        statusCode: 200,
        success: true,
        message: 'Profile retrieved successfully',
        data: {
          user: {
            _id: 'user-123',
            username: 'testuser',
            email: 'test@example.com',
            phoneNumber: '9841234567',
            createdAt: '2024-01-01T00:00:00.000Z',
          },
        },
      }
      vi.mocked(apiService.getProfile).mockResolvedValue(mockUserResponse)

      render(<Profile />, { wrapper: createWrapper() })

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'testuser' })).toBeInTheDocument()
      })

      // Test that back button renders with correct text
      const backButton = screen.getByRole('link', { name: /go back to main feature selection/i })
      expect(backButton).toBeInTheDocument()
      expect(backButton).toHaveTextContent('पछाडि जानुहोस्')
    })

    it('should render back button with ArrowLeft icon', async () => {
      // Mock successful API response
      const mockUserResponse = {
        statusCode: 200,
        success: true,
        message: 'Profile retrieved successfully',
        data: {
          user: {
            _id: 'user-123',
            username: 'testuser',
            email: 'test@example.com',
            phoneNumber: '9841234567',
          },
        },
      }
      vi.mocked(apiService.getProfile).mockResolvedValue(mockUserResponse)

      render(<Profile />, { wrapper: createWrapper() })

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'testuser' })).toBeInTheDocument()
      })

      // Test that back button contains ArrowLeft icon
      const backButton = screen.getByRole('link', { name: /go back to main feature selection/i })
      const arrowIcon = backButton.querySelector('svg')
      expect(arrowIcon).toBeInTheDocument()
      expect(arrowIcon).toHaveAttribute('aria-hidden', 'true')
    })
  })

  describe('Back Button Navigation', () => {
    it('should navigate to /choose when back button is clicked', async () => {
      // Mock successful API response
      const mockUserResponse = {
        statusCode: 200,
        success: true,
        message: 'Profile retrieved successfully',
        data: {
          user: {
            _id: 'user-123',
            username: 'testuser',
            email: 'test@example.com',
            phoneNumber: '9841234567',
          },
        },
      }
      vi.mocked(apiService.getProfile).mockResolvedValue(mockUserResponse)

      render(<Profile />, { wrapper: createWrapper() })

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'testuser' })).toBeInTheDocument()
      })

      // Test that back button navigates to /choose when clicked
      const backButton = screen.getByRole('link', { name: /go back to main feature selection/i })
      expect(backButton).toHaveAttribute('href', '/choose')
    })
  })

  describe('Back Button Styling', () => {
    it('should use correct styling classes from BUTTON_STYLES.back', async () => {
      // Mock successful API response
      const mockUserResponse = {
        statusCode: 200,
        success: true,
        message: 'Profile retrieved successfully',
        data: {
          user: {
            _id: 'user-123',
            username: 'testuser',
            email: 'test@example.com',
            phoneNumber: '9841234567',
          },
        },
      }
      vi.mocked(apiService.getProfile).mockResolvedValue(mockUserResponse)

      render(<Profile />, { wrapper: createWrapper() })

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'testuser' })).toBeInTheDocument()
      })

      // Test that back button uses correct styling classes
      const backButton = screen.getByRole('link', { name: /go back to main feature selection/i })
      
      // Check for BUTTON_STYLES.back classes
      expect(backButton).toHaveClass('flex')
      expect(backButton).toHaveClass('items-center')
      expect(backButton).toHaveClass('gap-2')
      expect(backButton).toHaveClass('text-gray-600')
      expect(backButton).toHaveClass('hover:text-blue-600')
      expect(backButton).toHaveClass('focus:outline-none')
      expect(backButton).toHaveClass('focus:ring-2')
      expect(backButton).toHaveClass('focus:ring-blue-500')
      expect(backButton).toHaveClass('focus:ring-offset-2')
      expect(backButton).toHaveClass('rounded-md')
      expect(backButton).toHaveClass('p-2')
      expect(backButton).toHaveClass('font-medium')
      expect(backButton).toHaveClass('transition-colors')
      expect(backButton).toHaveClass('duration-300')
    })

    it('should have proper accessibility attributes', async () => {
      // Mock successful API response
      const mockUserResponse = {
        statusCode: 200,
        success: true,
        message: 'Profile retrieved successfully',
        data: {
          user: {
            _id: 'user-123',
            username: 'testuser',
            email: 'test@example.com',
            phoneNumber: '9841234567',
          },
        },
      }
      vi.mocked(apiService.getProfile).mockResolvedValue(mockUserResponse)

      render(<Profile />, { wrapper: createWrapper() })

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'testuser' })).toBeInTheDocument()
      })

      // Test accessibility attributes
      const backButton = screen.getByRole('link', { name: /go back to main feature selection/i })
      expect(backButton).toHaveAttribute('aria-label', 'Go back to main feature selection')
      
      // Check that the navigation has proper breadcrumb aria-label
      const nav = screen.getByRole('navigation', { name: /breadcrumb/i })
      expect(nav).toBeInTheDocument()
      expect(nav).toHaveAttribute('aria-label', 'Breadcrumb')
    })
  })
})