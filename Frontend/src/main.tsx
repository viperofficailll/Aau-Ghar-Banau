import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import "leaflet/dist/leaflet.css";
import 'react-toastify/dist/ReactToastify.css';

import App from './App.tsx';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} newestOnTop closeOnClick pauseOnHover theme="light" />
    </QueryClientProvider>
  </StrictMode>,
)
