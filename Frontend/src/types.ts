export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  type: "Land" | "House";
  lat: number;
  lng: number;
  features: string[];
  contact: string; // owner phone
  ownerName: string;
  ownerEmail?: string;
  createdBy?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CostEstimationParams {
  area: number; // in sq ft
  floors: number;
  quality: "Budget" | "Standard" | "Premium";
  location: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  phoneNumber: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface AuthResponseData {
  user: User;
  accessToken: string;
}

export type AuthResponse = ApiResponse<AuthResponseData>;

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  phoneNumber: string;
  imageFile: File;
}

 export interface ProfileResponse {
  user: User;
}
