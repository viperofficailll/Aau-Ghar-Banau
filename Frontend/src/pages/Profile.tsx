import { useNavigate } from "react-router-dom";
import { User, LogOut } from "lucide-react";
import { logoutUser } from "../services/apiService";

// Define UserType interface
interface UserType {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

const Profile = () => {
  const navigate = useNavigate();

  // AUTH STATE CHECK COMMENTED OUT FOR UI DEV
  // Try to parse user from local storage
  // const userStr = localStorage.getItem('user');
  // const user: UserType | null = userStr ? JSON.parse(userStr) : null;

  // Mock User for UI Development
  const user: UserType = {
    id: "mock-id",
    name: "UI Test User",
    email: "user@example.com",
    role: "User",
    avatar: undefined,
  };

  const handleLogout = async () => {
    await logoutUser();
    // Dispatch event to update Header state without reload
    // window.dispatchEvent(new Event('auth-change'));
    navigate("/");
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-12 h-12 text-gray-500" />
          )}
        </div>
        <h2 className="text-2xl font-bold text-gray-800">
          {user?.name || "प्रयोगकर्ता (User)"}
        </h2>
        <p className="text-gray-500 mb-2">
          {user?.email || "user@example.com"}
        </p>
        <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full uppercase tracking-wide font-semibold mb-8">
          {user?.role || "User"}
        </span>

        <div className="space-y-2 text-left mb-8 border-t pt-4">
          <h3 className="font-bold text-gray-700">मेरो गतिविधि</h3>
          <p className="text-gray-600 text-sm">- 3 Cost Estimations created</p>
          <p className="text-gray-600 text-sm">- 1 Property listed</p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center justify-center w-full bg-red-50 text-red-600 py-2 rounded border border-red-100 hover:bg-red-100"
        >
          <LogOut className="w-4 h-4 mr-2" /> लग-आउट (Log Out)
        </button>
      </div>
    </div>
  );
};

export default Profile;
