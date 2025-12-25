import { useLocation, Link, Navigate } from "react-router-dom";
import { ArrowLeft, Box } from "lucide-react";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  FORM_STYLES 
} from "../../utils/cardStyles";

const ThreeDHomeResult = () => {
  const location = useLocation();
  const prompt = location.state?.prompt;

  if (!prompt) {
    return <Navigate to="/3d-home" />;
  }

  return (
    <div className={`${LAYOUT_STYLES.pageContainer} text-center`}>
      <div className={LAYOUT_STYLES.contentContainer}>
        <Link
          to="/3d-home"
          className={`${TYPOGRAPHY_STYLES.link} inline-flex items-center mb-8 hover:text-purple-600`}
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> नयाँ डिजाइन
        </Link>

        <div className={`${FORM_STYLES.container} shadow-xl flex flex-col items-center justify-center min-h-[400px]`}>
          <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center mb-6 animate-bounce">
            <Box className="w-12 h-12 text-purple-600" />
          </div>

          <h2 className={TYPOGRAPHY_STYLES.pageTitle}>
            3D House Model
          </h2>

          <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mb-2`}>generated based on:</p>
          <p className="text-gray-800 italic font-medium bg-gray-50 px-4 py-2 rounded-lg mb-8 max-w-lg">
            "{prompt}"
          </p>

          <div className="bg-blue-50 text-blue-800 px-6 py-4 rounded-xl border border-blue-100 max-w-md">
            <p className="font-bold mb-1">Demo Mode</p>
            <p className="text-sm">3D home will be generated here.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThreeDHomeResult;
