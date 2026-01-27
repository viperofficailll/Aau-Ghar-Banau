import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";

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
      navigate("/auth?error=oauth_failed");
      return;
    }

    if (success === "true" && user) {
      try {
        const userData = JSON.parse(decodeURIComponent(user));

        // Store authentication state
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("user", JSON.stringify(userData));

        // Trigger auth change event
        window.dispatchEvent(new Event("auth-change"));

        // Redirect to choose page
        navigate("/choose");
      } catch (err) {
        console.error("Failed to parse user data:", err);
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
