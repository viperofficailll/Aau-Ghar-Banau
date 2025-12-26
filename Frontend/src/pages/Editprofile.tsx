import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { 
  ArrowLeft, 
  Loader2, 
  AlertCircle, 
  User, 
  Camera, 
  X,
  Save,
  CheckCircle 
} from "lucide-react";
import { getProfile, updateProfile } from "../services/apiService";
import ErrorHandler from "../utils/errorHandler";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES,
  ALERT_STYLES 
} from "../utils/cardStyles";


interface EditProfileFormData {
  username: string;
  email: string;
  phoneNumber: string;
  imageFile?: FileList;
}

interface ImageState {
  preview: string | null;
  hasChanged: boolean;
  originalImage: string | null;
  isValid: boolean;
  validationError: string | null;
}

export const EditProfile = () => {
  const navigate = useNavigate();
  const [imageState, setImageState] = useState<ImageState>({
    preview: null,
    hasChanged: false,
    originalImage: null,
    isValid: true,
    validationError: null,
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [retryCount, setRetryCount] = useState(0);

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("Connection restored");
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      toast.error("Connection lost. Please check your internet connection.");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch current profile data
  const {
    data: profileResponse,
    isLoading: isLoadingProfile,
    isError: isProfileError,
    error: profileError,
  } = useQuery({
    queryKey: ["userProfile"],
    queryFn: getProfile,
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  // Form setup with React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    watch,
    setError,
    reset,
  } = useForm<EditProfileFormData>({
    defaultValues: {
      username: "",
      email: "",
      phoneNumber: "",
      imageFile: undefined,
    },
  });

  const watchedImageFile = watch("imageFile");

  // Update profile mutation with enhanced error handling
  const updateProfileMutation = useMutation({
    mutationFn: (formData: FormData) => updateProfile(formData),
    onSuccess: (response) => {
      if (response.success) {
        // Update localStorage with fresh data
        localStorage.setItem("user", JSON.stringify(response.data.user));
        window.dispatchEvent(new Event("auth-change"));
        
        // Show success message
        setShowSuccess(true);
        
        // Navigate back to profile after a short delay
        setTimeout(() => {
          navigate("/profile");
        }, 2000);
      }
    },
    onError: (error: any) => {
      console.error("Profile update error:", error);
      
      // Handle validation errors from backend
      if (ErrorHandler.isValidationError(error)) {
        const fieldErrors = ErrorHandler.handleValidationError(error);
        
        // Map backend validation errors to form fields
        Object.entries(fieldErrors).forEach(([field, message]) => {
          if (field !== 'general' && field in errors) {
            setError(field as keyof EditProfileFormData, {
              type: "server",
              message: message,
            });
          }
        });
        
        // Show general error if no specific field errors
        if (fieldErrors.general) {
          toast.error(fieldErrors.general);
        }
      } else if (ErrorHandler.isRetryableError(error)) {
        // Show retry option for retryable errors
        ErrorHandler.createRetryableToast(error, () => {
          toast.dismiss();
          updateProfileMutation.mutate(new FormData()); // Retry with same data
        });
      } else {
        // Show generic error message
        ErrorHandler.showErrorToast(error);
      }
    },
    retry: (failureCount, error) => {
      // Only retry for specific retryable errors
      return failureCount < 2 && ErrorHandler.isRetryableError(error);
    },
    retryDelay: (attemptIndex) => ErrorHandler.getRetryDelay(attemptIndex),
  });

  // Populate form with current user data when profile loads
  useEffect(() => {
    if (profileResponse?.success && profileResponse.data.user) {
      const user = profileResponse.data.user;
      reset({
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
      });
      
      // Set current image state
      const currentImage = user.image || null;
      setImageState({
        preview: currentImage,
        hasChanged: false,
        originalImage: currentImage,
        isValid: true,
        validationError: null,
      });
    }
  }, [profileResponse, reset]);

  // Image validation function
  const validateImageFile = (file: File): { isValid: boolean; error: string | null } => {
    // Check file size (5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      return {
        isValid: false,
        error: "फाइल साइज ५ MB भन्दा कम हुनुपर्छ",
      };
    }
    
    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: "केवल JPEG, PNG, र WebP फाइलहरू मात्र अनुमति छ",
      };
    }
    
    // Additional validation: check if it's actually an image
    if (!file.type.startsWith('image/')) {
      return {
        isValid: false,
        error: "केवल छवि फाइलहरू मात्र अनुमति छ",
      };
    }
    
    return { isValid: true, error: null };
  };

  // Handle image file selection and preview
  useEffect(() => {
    if (watchedImageFile && watchedImageFile.length > 0) {
      const file = watchedImageFile[0];
      
      // Validate the file
      const validation = validateImageFile(file);
      
      if (!validation.isValid) {
        setError("imageFile", {
          type: "manual",
          message: validation.error!,
        });
        
        setImageState(prev => ({
          ...prev,
          isValid: false,
          validationError: validation.error,
        }));
        return;
      }
      
      // Clear any previous errors
      setError("imageFile", { type: "manual", message: "" });
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageState(prev => ({
          ...prev,
          preview: reader.result as string,
          hasChanged: true,
          isValid: true,
          validationError: null,
        }));
      };
      
      reader.onerror = () => {
        setError("imageFile", {
          type: "manual",
          message: "फाइल पढ्न असफल भयो। पुन: प्रयास गर्नुहोस्।",
        });
        
        setImageState(prev => ({
          ...prev,
          isValid: false,
          validationError: "फाइल पढ्न असफल भयो",
        }));
      };
      
      reader.readAsDataURL(file);
    }
  }, [watchedImageFile, setError]);

  // Handle form submission with retry logic
  const onSubmit = (data: EditProfileFormData) => {
    // Check network connectivity
    if (!isOnline) {
      toast.error("No internet connection. Please check your connection and try again.");
      return;
    }

    const formData = new FormData();
    
    // Add text fields
    formData.append("username", data.username);
    formData.append("email", data.email);
    formData.append("phoneNumber", data.phoneNumber);
    
    // Handle image upload logic
    if (imageState.hasChanged && data.imageFile && data.imageFile.length > 0) {
      // User selected a new image
      formData.append("image", data.imageFile[0]);
    }
    // If no new image is selected, the backend will preserve the existing image
    // This implements requirement 2.5: "IF no image is provided, THE Edit_Profile_System SHALL maintain the existing image"
    
    // Store form data for potential retry
    (onSubmit as any).lastFormData = formData;
    
    updateProfileMutation.mutate(formData);
  };

  // Retry function for failed submissions
  const handleRetry = () => {
    if ((onSubmit as any).lastFormData) {
      setRetryCount(prev => prev + 1);
      updateProfileMutation.mutate((onSubmit as any).lastFormData);
    } else {
      // Fallback: re-submit current form data
      handleSubmit(onSubmit)();
    }
  };

  // Handle image removal
  const handleRemoveImage = () => {
    setImageState(prev => ({
      ...prev,
      preview: prev.originalImage, // Reset to original image or null
      hasChanged: prev.originalImage !== null, // Mark as changed only if there was an original image
      isValid: true,
      validationError: null,
    }));
    setValue("imageFile", undefined);
    setError("imageFile", { type: "manual", message: "" });
  };

  // Handle image reset to original
  const handleResetImage = () => {
    setImageState(prev => ({
      ...prev,
      preview: prev.originalImage,
      hasChanged: false,
      isValid: true,
      validationError: null,
    }));
    setValue("imageFile", undefined);
    setError("imageFile", { type: "manual", message: "" });
  };

  // Cleanup effect to prevent memory leaks
  useEffect(() => {
    return () => {
      // Clean up any object URLs that might have been created
      if (imageState.preview && imageState.preview.startsWith('blob:')) {
        URL.revokeObjectURL(imageState.preview);
      }
    };
  }, [imageState.preview]);

  // Handle authentication errors
  useEffect(() => {
    if (isProfileError && profileError) {
      console.error("Error fetching user profile:", profileError);

      // If unauthorized, redirect to login
      if (
        (profileError as Error & { response?: { status: number } }).response
          ?.status === 401
      ) {
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        navigate("/login");
      }
    }
  }, [isProfileError, profileError, navigate]);

  const isLoading = isLoadingProfile || updateProfileMutation.isPending;
  const error = profileError || updateProfileMutation.error;

  // Loading state
  if (isLoadingProfile) {
    return (
      <div className={LAYOUT_STYLES.pageContainer}>
        <div className={LAYOUT_STYLES.contentContainer}>
          <div className={`${FORM_STYLES.container} flex items-center justify-center min-h-[400px]`}>
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className={TYPOGRAPHY_STYLES.pageSubtitle}>प्रोफाइल लोड गर्दै...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (isProfileError || !profileResponse?.success) {
    return (
      <div className={LAYOUT_STYLES.pageContainer}>
        <div className={LAYOUT_STYLES.contentContainer}>
          <div className={`${FORM_STYLES.container} text-center`}>
            <div className={ALERT_STYLES.error}>
              <AlertCircle className="w-4 h-4 mr-2" />
              प्रोफाइल लोड गर्न असफल भयो। (Failed to load profile)
            </div>
            <button
              onClick={() => navigate("/profile")}
              className={BUTTON_STYLES.primary}
            >
              प्रोफाइलमा फर्कनुहोस्
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Success state
  if (showSuccess) {
    return (
      <div className={LAYOUT_STYLES.pageContainer}>
        <div className={LAYOUT_STYLES.contentContainer}>
          <div className={`${FORM_STYLES.container} text-center`}>
            <div className="mb-6">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h2 className={TYPOGRAPHY_STYLES.pageTitle}>सफल भयो!</h2>
              <p className={TYPOGRAPHY_STYLES.pageSubtitle}>
                तपाईंको प्रोफाइल सफलतापूर्वक अपडेट भयो।
              </p>
            </div>
            <div className="animate-pulse text-sm text-gray-500">
              प्रोफाइलमा फर्काइँदै...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        {/* Back Navigation */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <Link
            to="/profile"
            className={BUTTON_STYLES.back}
            aria-label="Go back to profile"
          >
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            प्रोफाइलमा फर्कनुहोस्
          </Link>
        </nav>

        <div className={FORM_STYLES.container}>
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className={TYPOGRAPHY_STYLES.pageTitle}>
              प्रोफाइल सम्पादन गर्नुहोस्
            </h1>
            <p className={TYPOGRAPHY_STYLES.pageSubtitle}>
              आफ्नो व्यक्तिगत जानकारी अपडेट गर्नुहोस्
            </p>
          </div>

          {/* Error Alert with Retry Option */}
          {error && (
            <div className={`${ALERT_STYLES.error} space-y-3`}>
              <div className="flex items-start">
                <AlertCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium">
                    {updateProfileMutation.error
                      ? "प्रोफाइल अपडेट गर्न असफल भयो"
                      : "त्रुटि भयो"}
                  </p>
                  <p className="text-sm mt-1">
                    {ErrorHandler.handleApiError(error).message}
                  </p>
                  {!isOnline && (
                    <p className="text-sm mt-1 text-orange-600">
                      इन्टरनेट जडान जाँच गर्नुहोस्
                    </p>
                  )}
                </div>
              </div>
              
              {/* Retry button for retryable errors */}
              {(ErrorHandler.isRetryableError(error) || !isOnline) && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleRetry}
                    disabled={updateProfileMutation.isPending}
                    className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    {updateProfileMutation.isPending ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        पुन: प्रयास गर्दै...
                      </>
                    ) : (
                      <>
                        पुन: प्रयास गर्नुहोस्
                        {retryCount > 0 && ` (${retryCount + 1})`}
                      </>
                    )}
                  </button>
                  
                  {!isOnline && (
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600"
                    >
                      पेज रिलोड गर्नुहोस्
                    </button>
                  )}
                </div>
              )}
              
              {/* Show request ID if available */}
              {(error as any)?.response?.data?.requestId && (
                <p className="text-xs text-gray-500 mt-2">
                  Request ID: {(error as any).response.data.requestId}
                </p>
              )}
            </div>
          )}

          {/* Network Status Warning */}
          {!isOnline && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center">
              <AlertCircle className="w-4 h-4 text-orange-600 mr-2" />
              <p className="text-orange-800 text-sm">
                इन्टरनेट जडान छैन। जडान पुनर्स्थापना पछि पुन: प्रयास गर्नुहोस्।
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Profile Image Section */}
            <div className="text-center">
              <div className="relative inline-block">
                <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                  {imageState.preview ? (
                    <img
                      src={imageState.preview}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-16 h-16 text-gray-500" />
                  )}
                </div>
                
                {/* Image state indicators */}
                {imageState.hasChanged && (
                  <div className="absolute -top-2 -right-2 bg-blue-500 text-white rounded-full p-1">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                )}
                
                {/* Remove/Reset image buttons */}
                {imageState.preview && (
                  <div className="absolute top-0 right-0 flex gap-1">
                    {imageState.hasChanged && imageState.originalImage && (
                      <button
                        type="button"
                        onClick={handleResetImage}
                        className="bg-blue-500 text-white rounded-full p-1 hover:bg-blue-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        aria-label="Reset to original image"
                        title="मूल छविमा फर्काउनुहोस्"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      aria-label="Remove image"
                      title="छवि हटाउनुहोस्"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Image upload input */}
              <div className="mb-4">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    {...register("imageFile")}
                    className="hidden"
                  />
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 ${
                    imageState.isValid 
                      ? "bg-gray-100 text-gray-700 hover:bg-gray-200" 
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}>
                    <Camera className="w-4 h-4" />
                    {imageState.hasChanged ? "अर्को फोटो छान्नुहोस्" : "फोटो परिवर्तन गर्नुहोस्"}
                  </div>
                </label>
                
                {/* Image validation error */}
                {errors.imageFile && (
                  <p className={`${TYPOGRAPHY_STYLES.errorText} mt-2`}>
                    {errors.imageFile.message}
                  </p>
                )}
                
                {/* Image state feedback */}
                {imageState.hasChanged && imageState.isValid && (
                  <p className="text-sm text-green-600 mt-2 flex items-center justify-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    नयाँ छवि तयार छ
                  </p>
                )}
                
                {/* Help text */}
                <p className="text-xs text-gray-500 mt-2">
                  JPEG, PNG, WebP फाइलहरू मात्र। अधिकतम 5MB।
                  {imageState.originalImage && !imageState.hasChanged && (
                    <>
                      <br />
                      <span className="text-blue-600">वर्तमान छवि कायम राखिनेछ।</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-5">
              {/* Username */}
              <div>
                <label className={TYPOGRAPHY_STYLES.formLabel}>
                  प्रयोगकर्ता नाम *
                </label>
                <input
                  type="text"
                  {...register("username", {
                    required: "प्रयोगकर्ता नाम आवश्यक छ",
                    minLength: {
                      value: 5,
                      message: "प्रयोगकर्ता नाम कम्तिमा ५ अक्षर हुनुपर्छ",
                    },
                  })}
                  className={errors.username ? FORM_STYLES.inputError : FORM_STYLES.input}
                  placeholder="ramsharma123"
                  aria-describedby={errors.username ? "username-error" : undefined}
                />
                {errors.username && (
                  <p id="username-error" className={TYPOGRAPHY_STYLES.errorText}>
                    {errors.username.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className={TYPOGRAPHY_STYLES.formLabel}>
                  इमेल ठेगाना *
                </label>
                <input
                  type="email"
                  {...register("email", {
                    required: "इमेल आवश्यक छ",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "वैध इमेल ठेगाना प्रविष्ट गर्नुहोस्",
                    },
                  })}
                  className={errors.email ? FORM_STYLES.inputError : FORM_STYLES.input}
                  placeholder="example@email.com"
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
                {errors.email && (
                  <p id="email-error" className={TYPOGRAPHY_STYLES.errorText}>
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label className={TYPOGRAPHY_STYLES.formLabel}>
                  फोन नम्बर *
                </label>
                <input
                  type="text"
                  {...register("phoneNumber", {
                    required: "फोन नम्बर आवश्यक छ",
                    pattern: {
                      value: /^\d{10}$/,
                      message: "फोन नम्बर ठीक १० अंक हुनुपर्छ",
                    },
                  })}
                  className={errors.phoneNumber ? FORM_STYLES.inputError : FORM_STYLES.input}
                  placeholder="9800000000"
                  aria-describedby={errors.phoneNumber ? "phone-error" : undefined}
                />
                {errors.phoneNumber && (
                  <p id="phone-error" className={TYPOGRAPHY_STYLES.errorText}>
                    {errors.phoneNumber.message}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
              <button
                type="submit"
                disabled={isLoading || (!isDirty && !imageState.hasChanged) || !imageState.isValid || !isOnline}
                className={`${BUTTON_STYLES.submit} disabled:opacity-50 disabled:cursor-not-allowed`}
                title={!isOnline ? "इन्टरनेट जडान आवश्यक छ" : undefined}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin w-5 h-5 mr-2" />
                    {retryCount > 0 ? `पुन: प्रयास गर्दै... (${retryCount + 1})` : "अपडेट गर्दै..."}
                  </>
                ) : !isOnline ? (
                  <>
                    <AlertCircle className="w-4 h-4 mr-2" />
                    इन्टरनेट जडान आवश्यक
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    परिवर्तनहरू सेभ गर्नुहोस्
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="w-full sm:w-auto bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors duration-300 flex justify-center items-center font-medium focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                रद्द गर्नुहोस्
              </button>
            </div>

            {/* Help Text */}
            {!isDirty && !imageState.hasChanged && (
              <div className="text-center text-sm text-gray-500 pt-4">
                परिवर्तनहरू सेभ गर्न कुनै फिल्ड परिवर्तन गर्नुहोस्
              </div>
            )}
            
            {/* Image validation help */}
            {!imageState.isValid && (
              <div className="text-center text-sm text-red-600 pt-4">
                छवि अपलोड गर्न पहिले त्रुटि समाधान गर्नुहोस्
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};