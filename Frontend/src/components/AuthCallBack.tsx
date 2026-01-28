import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const success = searchParams.get("success");
    const error = searchParams.get("error");
    const user = searchParams.get("user");

    if (error) {
      // Handle error
      console.error("OAuth error:", error);
      toast.error("Google लग-इन असफल भयो। पुन: प्रयास गर्नुहोस्।");
      navigate("/auth?error=oauth_failed");
      return;
    }

    if (success === "true" && user) {
      try {
        const userData = JSON.parse(decodeURIComponent(user));

        // Store authentication state
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("user", JSON.stringify(userData));
        
        // Store access token for API requests
        if (userData.accessToken) {
          localStorage.setItem("token", userData.accessToken);
        }

        // Trigger auth change event
        window.dispatchEvent(new Event("auth-change"));

        // Show success toast
        toast.success(`स्वागतम्, ${userData.username}! Google लग-इन सफल भयो।`, {
          position: "top-right",
          autoClose: 4000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });

        // Redirect to choose page
        navigate("/choose");
      } catch (err) {
        console.error("Failed to parse user data:", err);
        toast.error("प्रयोगकर्ता डेटा प्रक्रिया गर्न सकिएन। पुन: प्रयास गर्नुहोस्।");
        navigate("/auth?error=invalid_data");
      }
    } else {
      // No success or user data
      navigate("/auth");
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-gray-600">लग-इन प्रक्रिया गर्दै...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
