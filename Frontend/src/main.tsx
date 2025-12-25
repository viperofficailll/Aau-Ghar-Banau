import { createRoot } from 'react-dom/client';
import './index.css';
import "leaflet/dist/leaflet.css";
import 'react-toastify/dist/ReactToastify.css';

import App from './App.tsx';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';

// Enhanced QueryClient configuration for better performance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache property data for 5 minutes
      staleTime: 5 * 60 * 1000, // 5 minutes
      // Keep data in cache for 10 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      // Retry failed requests up to 2 times
      retry: 2,
      // Don't refetch on window focus for property data (user-initiated actions are more important)
      refetchOnWindowFocus: false,
      // Refetch on reconnect to ensure data freshness
      refetchOnReconnect: true,
    },
    mutations: {
      // Retry failed mutations once
      retry: 1,
    },
  },
});

createRoot(document.getElementById('root')!).render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} newestOnTop closeOnClick pauseOnHover theme="light" />
    </QueryClientProvider>
)
