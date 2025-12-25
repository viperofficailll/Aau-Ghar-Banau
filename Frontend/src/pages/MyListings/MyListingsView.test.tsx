import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import MyListingsView from './MyListingsView'
import * as apiService from '../../services/apiService'

// Mock the API service
vi.mock('../../services/apiService')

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

describe('MyListingsView Layout Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock authenticated user
    vi.mocked(localStorage.getItem).mockImplementation((key) => {
      if (key === 'token') return 'mock-token'
      if (key === 'user') return JSON.stringify({ _id: 'user-123' })
      return null
    })
  })

  describe('Custom Header Removal', () => {
    it('should not contain custom header implementation', async () => {
      // Mock successful API response with properties
      const mockProperties = [
        {
          id: 'prop-1',
          title: 'Test Property',
          description: 'Test description',
          price: 1000000,
          type: 'House' as const,
          lat: 27.7172,
          lng: 85.3240,
          features: ['Parking'],
          contact: '9841234567',
          ownerName: 'Test Owner',
          createdBy: 'user-123',
          image: 'test-image.jpg',
        },
      ]
      vi.mocked(apiService.getProperties).mockResolvedValue(mockProperties)

      render(<MyListingsView />, { wrapper: createWrapper() })

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByText('मेरा सम्पत्तिहरु (My Listings)')).toBeInTheDocument()
      })

      // Verify no custom header elements are present
      // The page should not have its own back button or custom navigation
      expect(screen.queryByText('Back')).not.toBeInTheDocument()
      expect(screen.queryByText('← Back')).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument()
      
      // Verify no custom header container with navigation elements
      const customHeaders = screen.queryAllByRole('banner')
      expect(customHeaders).toHaveLength(0) // No custom header elements within the component
    })
  })

  describe('Standard Header and Footer Presence', () => {
    it('should work with standard Header and Footer components from routing', async () => {
      // Mock successful API response
      vi.mocked(apiService.getProperties).mockResolvedValue([])

      render(<MyListingsView />, { wrapper: createWrapper() })

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByText('मेरा सम्पत्तिहरु (My Listings)')).toBeInTheDocument()
      })

      // Verify the component renders its main content without interfering with Header/Footer
      // The main content should have proper spacing for Header (pt-28 class should be applied by routing)
      const mainContent = screen.getByRole('main')
      expect(mainContent).toBeInTheDocument()
      
      // Verify the page structure allows for Header/Footer integration
      // The component should use the standard layout pattern
      expect(screen.getByText('मेरा सम्पत्तिहरु (My Listings)')).toBeInTheDocument()
      expect(screen.getByText('तपाईंका सूचीबद्ध सम्पत्तिहरू व्यवस्थापन गर्नुहोस्')).toBeInTheDocument()
    })

    it('should have proper layout structure for Header/Footer integration', async () => {
      vi.mocked(apiService.getProperties).mockResolvedValue([])

      render(<MyListingsView />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('मेरा सम्पत्तिहरु (My Listings)')).toBeInTheDocument()
      })

      // Verify the outer container has the correct classes for Header/Footer integration
      const outerContainer = screen.getByText('मेरा सम्पत्तिहरु (My Listings)').closest('.min-h-\\[calc\\(100vh-64px\\)\\]')
      expect(outerContainer).toHaveClass('min-h-[calc(100vh-64px)]', 'py-16', 'px-4', 'bg-gray-50')
    })
  })

  describe('Property Card Styling Consistency', () => {
    it('should apply Choose page card styling patterns to property cards', async () => {
      // Mock properties data
      const mockProperties = [
        {
          id: 'prop-1',
          title: 'Beautiful House',
          description: 'A lovely house with great amenities',
          price: 5000000,
          type: 'House' as const,
          lat: 27.7172,
          lng: 85.3240,
          features: ['Parking', 'Garden'],
          contact: '9841234567',
          ownerName: 'John Doe',
          createdBy: 'user-123',
          image: 'house.jpg',
        },
        {
          id: 'prop-2',
          title: 'Prime Land',
          description: 'Great location for building',
          price: 3000000,
          type: 'Land' as const,
          lat: 27.7172,
          lng: 85.3240,
          features: ['Road Access'],
          contact: '9841234568',
          ownerName: 'Jane Doe',
          createdBy: 'user-123',
        },
      ]
      vi.mocked(apiService.getProperties).mockResolvedValue(mockProperties)

      render(<MyListingsView />, { wrapper: createWrapper() })

      // Wait for properties to load
      await waitFor(() => {
        expect(screen.getByText('Beautiful House')).toBeInTheDocument()
      })

      // Find property cards by their article elements with listitem role
      const propertyCards = screen.getAllByRole('listitem').filter(item => 
        item.tagName.toLowerCase() === 'article'
      )
      expect(propertyCards).toHaveLength(2)

      // Verify Choose page card styling patterns are applied
      propertyCards.forEach((card) => {
        // Check for Choose page card classes: bg-white, p-8, rounded-2xl, shadow-sm, border
        expect(card).toHaveClass('bg-white')
        expect(card).toHaveClass('p-8')
        expect(card).toHaveClass('rounded-2xl')
        expect(card).toHaveClass('shadow-sm')
        expect(card).toHaveClass('border')
        
        // Check for hover effects matching Choose page: hover:-translate-y-1, hover:shadow-lg
        expect(card).toHaveClass('hover:-translate-y-1')
        expect(card).toHaveClass('hover:shadow-lg')
        
        // Check for transition classes
        expect(card).toHaveClass('transition-all')
        
        // Check for animation classes matching Choose page
        expect(card).toHaveClass('animate-in')
        expect(card).toHaveClass('zoom-in-95')
        expect(card).toHaveClass('duration-500')
      })
    })

    it('should use consistent grid layout matching Choose page patterns', async () => {
      const mockProperties = [
        {
          id: 'prop-1',
          title: 'Test Property 1',
          description: 'Test description',
          price: 1000000,
          type: 'House' as const,
          lat: 27.7172,
          lng: 85.3240,
          features: [],
          contact: '9841234567',
          ownerName: 'Test Owner',
          createdBy: 'user-123',
        },
      ]
      vi.mocked(apiService.getProperties).mockResolvedValue(mockProperties)

      render(<MyListingsView />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('Test Property 1')).toBeInTheDocument()
      })

      // Find the grid container
      const gridContainer = screen.getByRole('list', { name: /your property listings/i })
      
      // Verify Choose page grid classes are applied
      expect(gridContainer).toHaveClass('grid')
      expect(gridContainer).toHaveClass('grid-cols-1')
      expect(gridContainer).toHaveClass('md:grid-cols-2')
      expect(gridContainer).toHaveClass('gap-8')
      expect(gridContainer).toHaveClass('max-w-5xl')
      expect(gridContainer).toHaveClass('mx-auto')
    })

    it('should apply consistent container and spacing patterns', async () => {
      vi.mocked(apiService.getProperties).mockResolvedValue([])

      render(<MyListingsView />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('मेरा सम्पत्तिहरु (My Listings)')).toBeInTheDocument()
      })

      // Find the main content container
      const mainContent = screen.getByRole('main')
      
      // Verify Choose page container patterns
      expect(mainContent).toHaveClass('max-w-6xl')
      expect(mainContent).toHaveClass('mx-auto')
      
      // Verify the outer container has Choose page background and spacing
      const outerContainer = mainContent.parentElement
      expect(outerContainer).toHaveClass('min-h-[calc(100vh-64px)]')
      expect(outerContainer).toHaveClass('py-16')
      expect(outerContainer).toHaveClass('px-4')
      expect(outerContainer).toHaveClass('bg-gray-50')
    })
  })

  describe('Empty State Card Styling', () => {
    it('should apply Choose page card patterns to empty state', async () => {
      vi.mocked(apiService.getProperties).mockResolvedValue([])

      render(<MyListingsView />, { wrapper: createWrapper() })

      await waitFor(() => {
        expect(screen.getByText('No Properties Listed')).toBeInTheDocument()
      })

      // Find the empty state card
      const emptyStateCard = screen.getByText('No Properties Listed').closest('div')
      
      // Verify Choose page card styling is applied to empty state
      expect(emptyStateCard).toHaveClass('bg-white')
      expect(emptyStateCard).toHaveClass('p-8')
      expect(emptyStateCard).toHaveClass('rounded-2xl')
      expect(emptyStateCard).toHaveClass('shadow-sm')
      expect(emptyStateCard).toHaveClass('border')
      expect(emptyStateCard).toHaveClass('animate-in')
      expect(emptyStateCard).toHaveClass('zoom-in-95')
      expect(emptyStateCard).toHaveClass('duration-500')
    })
  })
})