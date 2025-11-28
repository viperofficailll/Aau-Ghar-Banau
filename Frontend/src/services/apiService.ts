import axios from "axios";
import type {
  CostEstimationParams,
  Property,
  LoginCredentials,
  RegisterData,
  AuthResponse,
} from "../types";

// Base API URL - Change this to your actual backend URL in production
const API_BASE_URL = "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface HouseConfig {
  floors: number;
  width: number;
  depth: number;
  wallColor: string;
  roofColor: string;
  roofType: "gable" | "flat" | "pyramid" | "pagoda" | "dome";
  structureType: "residential" | "temple" | "commercial";
  windowCount: number;
}

// Helper to handle errors gracefully or return mock data if backend is offline
const handleApiError = (error: any, mockData: any) => {
  console.error("API Error:", error);
  // In a real app, you might want to throw the error.
  // For demonstration purposes, we fall back to mock data if the server is unreachable.
  if (mockData) return mockData;
  throw error;
};

// --- Authentication APIs ---

export const loginUser = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post("/auth/login", credentials);
    // Persist token
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    // Mock Fallback
    const mockUser = {
      id: "user-123",
      name: "Test User",
      email: credentials.email,
      role: credentials.role || "user",
    };
    const mockResponse = {
      token: "mock-jwt-token-12345",
      user: mockUser,
    };

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Check for specific mock error (e.g. wrong password)
    // For now, always succeed in mock mode
    localStorage.setItem("token", mockResponse.token);
    localStorage.setItem("user", JSON.stringify(mockUser));

    return handleApiError(error, mockResponse);
  }
};

export const registerUser = async (
  data: RegisterData
): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post("/auth/register", data);
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    // Mock Fallback
    const mockUser = {
      id: "user-" + Math.floor(Math.random() * 1000),
      name: data.name,
      email: data.email,
      role: data.role || "user",
    };
    const mockResponse = {
      token: "mock-jwt-token-new-user",
      user: mockUser,
    };

    await new Promise((resolve) => setTimeout(resolve, 800));

    localStorage.setItem("token", mockResponse.token);
    localStorage.setItem("user", JSON.stringify(mockUser));

    return handleApiError(error, mockResponse);
  }
};

export const logoutUser = async (): Promise<void> => {
  try {
    await apiClient.post("/auth/logout");
  } catch (error) {
    console.warn(
      "Logout endpoint failed or unreachable, clearing local state anyway."
    );
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("isLoggedIn"); // Legacy support
  }
};

// --- Cost Estimation API ---
export const getCostEstimation = async (
  params: CostEstimationParams
): Promise<string> => {
  // FORCE MOCK DATA FOR TESTING
  // This bypasses the backend completely to ensure a result is always returned.

  const area = Number(params.area) || 1000;
  const floors = Number(params.floors) || 2;
  const quality = params.quality || "Standard";
  const location = params.location || "Kathmandu";

  // Simulate Calculation Logic
  const rates: Record<string, number> = {
    Budget: 2800,
    Standard: 3800,
    Premium: 5500,
  };

  const rate = rates[quality] || 3800;
  const estimatedTotal = area * floors * rate;

  // Breakdown
  const materials = estimatedTotal * 0.6;
  const labor = estimatedTotal * 0.25;
  const finishing = estimatedTotal * 0.15;

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return `
# 🏠 विस्तृत लागत अनुमान (Cost Estimation Report)

---

## 📋 परियोजना विवरण (Project Details)
* **जग्गाको क्षेत्रफल (Area):** ${area} Sq. Ft.
* **तल्ला संख्या (Floors):** ${floors}
* **गुणस्तर (Quality):** ${quality}
* **स्थान (Location):** ${location}

---

## 💰 कुल अनुमानित लागत (Total Estimated Cost)
# **रु. ${estimatedTotal.toLocaleString("en-IN")}**
*(अक्षरेरुपी: ${
    quality === "Premium" ? "महँगो" : "मध्यम"
  } स्तरको निर्माणको लागि)*

---

## 📊 खर्चको बाँडफाँड (Cost Breakdown)

### १. निर्माण सामग्री (Materials) - ६०%
**जम्मा: रु. ${materials.toLocaleString("en-IN")}**
* **सिमेन्ट (Cement):** रु. ${(materials * 0.25).toLocaleString("en-IN")}
* **छड (Steel/Rebar):** रु. ${(materials * 0.3).toLocaleString("en-IN")}
* **ईट्टा (Bricks):** रु. ${(materials * 0.2).toLocaleString("en-IN")}
* **गिट्टी/बालुवा (Aggregates):** रु. ${(materials * 0.15).toLocaleString(
    "en-IN"
  )}
* **अन्य (Others):** रु. ${(materials * 0.1).toLocaleString("en-IN")}

### २. श्रम ज्याला (Labor Cost) - २५%
**जम्मा: रु. ${labor.toLocaleString("en-IN")}**
* दक्ष मिस्त्री, लेबर र ठेकेदार खर्च समावेश

### ३. फिनिसिङ र अन्य (Finishing & Misc) - १५%
**जम्मा: रु. ${finishing.toLocaleString("en-IN")}**
* पेन्टिङ, प्लम्बिङ, इलेक्ट्रिकल, र आकस्मिक खर्च

---

> **नोट:** यो अनुमानित बजार दरमा आधारित छ। वास्तविक खर्च निर्माणको समय, सामग्रीको ब्राण्ड र साइटको अवस्था अनुसार १०-१५% फरक पर्न सक्छ।
`;
};

// --- Blueprint API ---
export const getBlueprint = async (data: any): Promise<string> => {
  // FORCE MOCK DATA FOR TESTING

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Encode parameters safely for the URL
  const sizeText = encodeURIComponent(data.size || "Standard Plot");
  const dirText = encodeURIComponent(data.direction || "North");
  const reqText = encodeURIComponent(
    data.requirements
      ? data.requirements.substring(0, 20) + "..."
      : "Custom Design"
  );

  // Return a dynamic placeholder image URL using %0A for newlines in the query param
  return `https://placehold.co/1024x768/f0f9ff/1e40af.png?text=Blueprint+Design%0ASize:+${sizeText}%0AFacing:+${dirText}%0A${reqText}`;
};

// --- 3D Home Configuration API ---
export const get3DHouseConfig = async (
  promptText: string,
  style: string
): Promise<HouseConfig> => {
  // FORCE MOCK DATA FOR TESTING

  // Simulate AI generation time
  await new Promise((resolve) => setTimeout(resolve, 2500));

  const pLower = promptText.toLowerCase();
  const isTemple = pLower.includes("temple") || pLower.includes("mandir");
  const isLuxury = style === "Luxury Villa";
  const isModern = style === "Modern" || style === "Minimalist";
  const isCottage = style === "Cottage";

  // Temple Configuration
  if (isTemple) {
    return {
      floors: 3,
      width: 12,
      depth: 12,
      wallColor: "#8B4513", // Wood/Brick
      roofColor: "#DAA520", // Gold
      roofType: "pagoda",
      structureType: "temple",
      windowCount: 1,
    };
  }

  // Luxury Villa Configuration
  if (isLuxury) {
    return {
      floors: 2,
      width: 18,
      depth: 15,
      wallColor: "#ffffff",
      roofColor: "#333333",
      roofType: "flat",
      structureType: "residential",
      windowCount: 3,
    };
  }

  // Cottage Configuration
  if (isCottage) {
    return {
      floors: 1,
      width: 10,
      depth: 8,
      wallColor: "#DEB887", // Burlywood
      roofColor: "#5D4037", // Brown
      roofType: "gable",
      structureType: "residential",
      windowCount: 2,
    };
  }

  // Standard/Modern Configuration
  return {
    floors: 2,
    width: 14,
    depth: 12,
    wallColor: isModern ? "#F5F5F5" : "#f5f5dc",
    roofColor: isModern ? "#222222" : "#8b4513",
    roofType: isModern ? "flat" : "gable",
    structureType: "residential",
    windowCount: 2,
  };
};

// --- Dalali (Real Estate) API ---

// Mock Database for fallback
let mockProperties: Property[] = Array.from({ length: 10 }).map((_, i) => ({
  id: `prop-${i}`,
  title:
    i % 2 === 0
      ? `आधुनिक घर बिक्रीमा (House ${i + 1})`
      : `आकर्षक घडेरी (Land ${i + 1})`,
  description: "काठमाण्डौको मुटुमा अवस्थित सुन्दर सम्पत्ति।",
  price: 10000000 + i * 500000,
  type: i % 2 === 0 ? "House" : "Land",
  lat: 28.1946 + (Math.random() - 0.5) * 0.01,
  lng: 83.9737 + (Math.random() - 0.5) * 0.01,
  features: ["Road", "Water", "Electricity"],
  contact: "9800000000",
  image:
    "https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
}));

export const getProperties = async (): Promise<Property[]> => {
  try {
    const response = await apiClient.get("/properties");
    return response.data;
  } catch (error) {
    return handleApiError(error, [...mockProperties]);
  }
};

export const addProperty = async (formData: FormData): Promise<Property> => {
  try {
    const response = await apiClient.post("/properties", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Failed to add property via API, using mock fallback.");

    // Mock fallback: Create a property object from FormData for client-side display
    const newProp: any = {};
    formData.forEach((value, key) => {
      if (key === "image" && value instanceof File) {
        newProp[key] = URL.createObjectURL(value);
      } else {
        newProp[key] = value;
      }
    });

    // Ensure ID and numeric types
    const fallbackProp: Property = {
      id: Math.random().toString(36).substr(2, 9),
      title: newProp.title || "Untitled",
      description: newProp.description || "",
      price: Number(newProp.price) || 0,
      type: newProp.type as "Land" | "House",
      lat: Number(newProp.lat),
      lng: Number(newProp.lng),
      features: newProp.features
        ? (newProp.features as string).split(",").map((s) => s.trim())
        : [],
      contact: newProp.contact || "",
      image:
        newProp.image ||
        "https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    };

    mockProperties.push(fallbackProp);
    return fallbackProp;
  }
};
