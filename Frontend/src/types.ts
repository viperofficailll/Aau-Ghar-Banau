export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  type: "Land" | "House";
  lat: number;
  lng: number;
  features: string[];
  contact: string;
  image?: string;
}

export interface CostEstimationParams {
  area: number; // in sq ft
  floors: number;
  quality: "Budget" | "Standard" | "Premium";
  location: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
  avatar?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
  role?: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: string;
  phone?: string;
  address?: string;
}
