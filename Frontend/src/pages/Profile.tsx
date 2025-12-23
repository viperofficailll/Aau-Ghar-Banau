import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { User, LogOut, Loader2, Edit2 } from "lucide-react";
import { getProfile, logoutUser } from "../services/apiService";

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
      <div className="max-w-2xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-md p-8 flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  if (isError || !response?.success) {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-red-600 mb-4">
            प्रोफाइल लोड गर्न असफल भयो। (Failed to load profile)
          </p>
          <button
            onClick={() => navigate("/login")}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            लगइन गर्नुहोस् (Login)
          </button>
        </div>
      </div>
    );
  }

  const user = response.data.user;

  return (
    <div className="max-w-2xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-md p-8">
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
          <h2 className="text-2xl font-bold text-gray-800">{user.username}</h2>
        </div>

        {/* Profile Details */}
        <div className="space-y-4 mb-8">
          <div className="border-b pb-4">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">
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
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">
              मेरो गतिविधि (My Activity)
            </h3>
            <div className="space-y-2">
              <p className="text-gray-600 text-sm">
                • 3 Cost Estimations created
              </p>
              <p className="text-gray-600 text-sm">• 1 Property listed</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleEdit}
            className="flex items-center justify-center w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors"
          >
            <Edit2 className="w-4 h-4 mr-2" />
            प्रोफाइल सम्पादन गर्नुहोस् (Edit Profile)
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-full bg-red-50 text-red-600 py-2 rounded border border-red-100 hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            लग-आउट (Log Out)
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
