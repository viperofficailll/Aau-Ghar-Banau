import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import PropertyDetailsPage from './PropertyDetailsPage'
import * as apiService from '../../services/apiService'

// Mock the API service
vi.mock('../../services/apiService')

// Mock react-router-dom hooks
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useParams: () => ({ id: 'test-property-id' }),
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

describe('PropertyDetailsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should display loading state initially', () => {
    // Mock the API call to return a pending promise
    vi.mocked(apiService.getPropertyById).mockImplementation(
      () => new Promise(() => {}) // Never resolves
    )

    render(<PropertyDetailsPage />, { wrapper: createWrapper() })

    expect(screen.getByText('Loading property details...')).toBeInTheDocument()
  })

  it('should display error state when property is not found', async () => {
    // Mock the API call to reject with a 404-like error
    const error = new Error('Property not found')
    // @ts-ignore - Adding status property for error handling
    error.response = { status: 404 }
    vi.mocked(apiService.getPropertyById).mockRejectedValue(error)

    render(<PropertyDetailsPage />, { wrapper: createWrapper() })

    // Wait for error state to appear
    expect(await screen.findByText('Property Not Found')).toBeInTheDocument()
    expect(screen.getByText("The property you're looking for doesn't exist or has been removed.")).toBeInTheDocument()
  })

  it('should display property details when data is loaded successfully', async () => {
    const mockProperty = {
      id: 'test-property-id',
      title: 'Beautiful House in Kathmandu',
      description: 'A lovely house with great amenities',
      price: 5000000,
      type: 'House' as const,
      lat: 27.7172,
      lng: 85.3240,
      features: ['Parking', 'Garden', 'Water'],
      contact: '9841234567',
      ownerName: 'John Doe',
      ownerEmail: 'john@example.com',
      image: 'https://example.com/house.jpg',
    }

    // Mock successful API response
    vi.mocked(apiService.getPropertyById).mockResolvedValue(mockProperty)

    render(<PropertyDetailsPage />, { wrapper: createWrapper() })

    // Wait for property details to appear
    expect(await screen.findByText('Beautiful House in Kathmandu')).toBeInTheDocument()
    expect(screen.getByText('Rs. 5,000,000')).toBeInTheDocument()
    expect(screen.getByText('घर (House)')).toBeInTheDocument()
    expect(screen.getByText('A lovely house with great amenities')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('john@example.com')).toBeInTheDocument()
    expect(screen.getByText('9841234567')).toBeInTheDocument()
    
    // Check features
    expect(screen.getByText('Parking')).toBeInTheDocument()
    expect(screen.getByText('Garden')).toBeInTheDocument()
    expect(screen.getByText('Water')).toBeInTheDocument()
  })

  it('should handle back navigation', async () => {
    const mockProperty = {
      id: 'test-property-id',
      title: 'Test Property',
      description: 'Test description',
      price: 1000000,
      type: 'Land' as const,
      lat: 27.7172,
      lng: 85.3240,
      features: [],
      contact: '9841234567',
      ownerName: 'Test Owner',
    }

    vi.mocked(apiService.getPropertyById).mockResolvedValue(mockProperty)

    render(<PropertyDetailsPage />, { wrapper: createWrapper() })

    // Wait for component to load
    await screen.findByText('Test Property')

    // Click back button
    const backButton = screen.getByText('पछाडि जानुहोस्')
    backButton.click()

    // Verify navigate was called with -1 (go back)
    expect(mockNavigate).toHaveBeenCalledWith(-1)
  })
})