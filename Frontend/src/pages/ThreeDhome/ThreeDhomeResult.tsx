import { useLocation, Link, Navigate } from "react-router-dom";
import { ArrowLeft, Box } from "lucide-react";

const ThreeDHomeResult = () => {
  const location = useLocation();
  const prompt = location.state?.prompt;

  if (!prompt) {
    return <Navigate to="/3d-home" />;
  }

  return (
    <div className="max-w-4xl mx-auto p-4 py-8 text-center">
      <Link
        to="/3d-home"
        className="inline-flex items-center text-gray-600 hover:text-purple-600 mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> नयाँ डिजाइन
      </Link>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-12 flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
          <Box className="w-12 h-12 text-purple-600" />
        </div>

        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          3D House Model
        </h2>

        <p className="text-xl text-gray-600 mb-2">generated based on:</p>
        <p className="text-gray-800 italic font-medium bg-gray-50 px-4 py-2 rounded-lg mb-8 max-w-lg">
          "{prompt}"
        </p>

        <div className="bg-blue-50 text-blue-800 px-6 py-4 rounded-xl border border-blue-100 max-w-md">
          <p className="font-bold mb-1">Demo Mode</p>
          <p className="text-sm">3D home will be generated here.</p>
        </div>
      </div>
    </div>
  );
};

export default ThreeDHomeResult;
