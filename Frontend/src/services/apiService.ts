import axios from "axios";
import { toast } from "react-toastify";
import ErrorHandler from "../utils/errorHandler";
import type {
  ApiResponse,
  AuthResponse,
  AuthResponseData,
  CostEstimationParams,
  LoginCredentials,
  ProfileResponse,
  Property,
  RegisterRequest,
  User,
} from "../types";

// Use environment override when available, fallback to local dev server
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api/v1/gharbanau";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add timeout to all requests
    config.timeout = 30000; // 30 seconds
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to show backend messages and handle errors with retry logic
apiClient.interceptors.response.use(
  (response) => {
    const method = response.config?.method?.toLowerCase();
    const message = (response.data as ApiResponse<unknown>)?.message;
    if (message && method && method !== "get") {
      toast.success(message);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Handle authentication errors
    if (ErrorHandler.isAuthError(error)) {
      ErrorHandler.handleAuthError(error);
      return Promise.reject(error);
    }

    // Handle network connection errors
    if (ErrorHandler.isNetworkError(error)) {
      // Check if we're online
      if (!navigator.onLine) {
        ErrorHandler.handleConnectionError();
        return Promise.reject(error);
      }
    }

    // Retry logic for retryable errors
    if (ErrorHandler.isRetryableError(error) && !originalRequest._retry) {
      originalRequest._retry = true;
      originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;
      
      if (originalRequest._retryCount <= 3) {
        const delay = ErrorHandler.getRetryDelay(originalRequest._retryCount - 1);
        
        // Show retry notification
        toast.info(`Request failed. Retrying in ${Math.ceil(delay / 1000)} seconds...`, {
          autoClose: delay,
        });
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return apiClient(originalRequest);
      }
    }

    // Handle other errors with user-friendly messages
    const apiError = ErrorHandler.handleApiError(error);
    
    // Don't show toast for validation errors (handled by forms)
    if (!ErrorHandler.isValidationError(error)) {
      // Show retryable toast for retryable errors
      if (ErrorHandler.isRetryableError(error)) {
        ErrorHandler.createRetryableToast(error, () => {
          toast.dismiss();
          window.location.reload();
        });
      } else {
        ErrorHandler.showErrorToast(error);
      }
    }
    
    return Promise.reject(error);
  }
);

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

// --- Authentication APIs ---

export const loginUser = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  const response = await apiClient.post<ApiResponse<AuthResponseData>>(
    "/auth/login",
    credentials
  );

  const { accessToken, user } = response.data.data;

  if (accessToken) {
    localStorage.setItem("token", accessToken);
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("isLoggedIn", "true");
    window.dispatchEvent(new Event("auth-change"));
  }

  return response.data;
};

export const registerUser = async (
  data: RegisterRequest
): Promise<ApiResponse<{ user: User }>> => {
  const formData = new FormData();
  formData.append("username", data.username);
  formData.append("email", data.email);
  formData.append("password", data.password);
  formData.append("phoneNumber", data.phoneNumber);
  formData.append("image", data.imageFile);

  const response = await apiClient.post<ApiResponse<{ user: User }>>(
    "/auth/register",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  try {
    await apiClient.post("/user/logout");
  } catch {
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
type BlueprintRequest = {
  size?: string;
  direction?: string;
  requirements?: string;
};

export const getBlueprint = async (data: BlueprintRequest): Promise<string> => {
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

export const getProperties = async (): Promise<Property[]> => {
  const response = await apiClient.get<ApiResponse<{ properties: Property[] }>>(
    "/property"
  );
  return response.data.data.properties;
};

export const addProperty = async (formData: FormData): Promise<Property> => {
  const response = await apiClient.post<ApiResponse<{ property: Property }>>(
    "/property",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data.data.property;
};

export const getPropertyById = async (id: string): Promise<Property> => {
  const response = await apiClient.get<ApiResponse<{ property: Property }>>(
    `/property/${id}`
  );
  return response.data.data.property;
};

export const updateProperty = async (
  id: string, 
  formData: FormData
): Promise<Property> => {
  const response = await apiClient.put<ApiResponse<{ property: Property }>>(
    `/property/${id}`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data.data.property;
};

export const deleteProperty = async (id: string): Promise<void> => {
  await apiClient.delete(`/property/${id}`);
};

// Get user profile from API
export const getProfile = async (): Promise<ApiResponse<ProfileResponse>> => {
  const response = await apiClient.get<ApiResponse<ProfileResponse>>(
    "/user/getprofile"
  );
  return response.data;
};

// Update user profile with enhanced error handling
export const updateProfile = async (formData: FormData): Promise<ApiResponse<ProfileResponse>> => {
  try {
    const response = await ErrorHandler.withRetry(
      async () => {
        return await apiClient.put<ApiResponse<ProfileResponse>>(
          "/user/edit-profile",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
            timeout: 60000, // 60 seconds for file uploads
          }
        );
      },
      2, // Max 2 retries for profile updates
      (error, attempt) => {
        console.warn(`Profile update attempt ${attempt} failed:`, error.message);
      }
    );
    
    return response.data;
  } catch (error: any) {
    // Handle specific upload errors
    if (error.code === 'ECONNABORTED') {
      throw new Error('Upload timed out. Please try again with a smaller image.');
    }
    
    if (error.response?.status === 413) {
      throw new Error('File too large. Please use a smaller image.');
    }
    
    if (error.response?.status === 507) {
      throw new Error('Storage space full. Please try again later.');
    }
    
    // Re-throw the original error for other cases
    throw error;
  }
};
