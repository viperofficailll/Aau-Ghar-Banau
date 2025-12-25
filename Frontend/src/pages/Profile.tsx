import { useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { User, LogOut, Loader2, Edit2, ArrowLeft } from "lucide-react";
import { getProfile, logoutUser } from "../services/apiService";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES,
  ALERT_STYLES 
} from "../utils/cardStyles";

const Profile = () => {
  const navigate = useNavigate();

  // Use TanStack Query to fetch profile
  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["userProfile"],
    queryFn: getProfile,
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  // Handle success and error side effects
  useEffect(() => {
    if (response?.success) {
      // Update localStorage with fresh data
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }
  }, [response]);

  useEffect(() => {
    if (isError && error) {
      console.error("Error fetching user profile:", error);

      // If unauthorized, redirect to login
      if (
        (error as Error & { response?: { status: number } }).response
          ?.status === 401
      ) {
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        navigate("/login");
      }
    }
  }, [isError, error, navigate]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      window.dispatchEvent(new Event("auth-change"));
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
      navigate("/");
    }
  };

  const handleEdit = () => {
    navigate("/profile/edit");
  };

  if (isLoading) {
    return (
      <div className={LAYOUT_STYLES.pageContainer}>
        <div className={LAYOUT_STYLES.contentContainer}>
          <div className={`${FORM_STYLES.container} flex items-center justify-center min-h-[400px]`}>
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className={TYPOGRAPHY_STYLES.pageSubtitle}>Loading profile...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !response?.success) {
    return (
      <div className={LAYOUT_STYLES.pageContainer}>
        <div className={LAYOUT_STYLES.contentContainer}>
          <div className={`${FORM_STYLES.container} text-center`}>
            <div className={ALERT_STYLES.error}>
              प्रोफाइल लोड गर्न असफल भयो। (Failed to load profile)
            </div>
            <button
              onClick={() => navigate("/login")}
              className={BUTTON_STYLES.primary}
            >
              लगइन गर्नुहोस् (Login)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const user = response.data.user;

  return (
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        {/* Back Navigation */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <Link
            to="/choose"
            className={BUTTON_STYLES.back}
            aria-label="Go back to main feature selection"
          >
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            पछाडि जानुहोस्
          </Link>
        </nav>

        <div className={FORM_STYLES.container}>
          {/* Profile Header */}
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-gray-500" />
              )}
            </div>
            <h2 className={TYPOGRAPHY_STYLES.pageTitle}>{user.username}</h2>
          </div>

          {/* Profile Details */}
          <div className="space-y-4 mb-8">
            <div className="border-b pb-4">
              <h3 className={`${TYPOGRAPHY_STYLES.sectionHeading} text-sm font-semibold text-gray-500 uppercase mb-2`}>
                व्यक्तिगत जानकारी (Personal Information)
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Username:</span>
                  <span className="text-gray-800">{user.username}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Email:</span>
                  <span className="text-gray-800">{user.email}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Phone Number:</span>
                  <span className="text-gray-800">{user.phoneNumber}</span>
                </div>

                {user.createdAt && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 font-medium">
                      Member Since:
                    </span>
                    <span className="text-gray-800">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="border-b pb-4">
              <h3 className={`${TYPOGRAPHY_STYLES.sectionHeading} text-sm font-semibold text-gray-500 uppercase mb-2`}>
                मेरो गतिविधि (My Activity)
              </h3>
              <div className="space-y-2">
                <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} text-sm`}>
                  • 3 Cost Estimations created
                </p>
                <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} text-sm`}>
                  • 1 Property listed
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleEdit}
              className={BUTTON_STYLES.submit}
            >
              <Edit2 className="w-4 h-4 mr-2" />
              प्रोफाइल सम्पादन गर्नुहोस् (Edit Profile)
            </button>

            <button
              onClick={handleLogout}
              className="w-full bg-red-50 text-red-600 py-3 px-4 rounded-lg border border-red-100 hover:bg-red-100 transition-colors duration-300 flex justify-center items-center font-medium focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              <LogOut className="w-4 h-4 mr-2" />
              लग-आउट (Log Out)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
