import { Link, useLocation, Navigate } from "react-router-dom";
import { PenTool, Download } from "lucide-react";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES 
} from "../../utils/cardStyles";

const BlueprintResult = () => {
  const location = useLocation();
  const imageUrl = location.state?.imageUrl;
  const data = location.state?.data;

  if (!imageUrl) {
    return <Navigate to="/blueprint" />;
  }

  return (
    <div className={`${LAYOUT_STYLES.pageContainer} text-center`}>
      <div className={LAYOUT_STYLES.contentContainer}>
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <PenTool className="w-10 h-10 text-green-600" />
        </div>
        <h2 className={TYPOGRAPHY_STYLES.pageTitle}>
          नक्सा तयार भयो! (Blueprint Ready)
        </h2>
        <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mb-8`}>
          तपाईंको आवश्यकता अनुसारको स्केच AI द्वारा तयार पारिएको छ।
        </p>

        <div className={`${FORM_STYLES.container} shadow-xl mb-8`}>
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg bg-gray-100">
            <img
              src={imageUrl}
              alt="Generated Blueprint"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="p-6 text-left border-t mt-4">
            <div className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
              अनुरोध विवरण
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div className="bg-gray-50 p-3 rounded">
                <span className="block font-medium text-gray-500 text-xs uppercase">
                  साइज
                </span>
                <span className="font-bold text-gray-800 text-lg">
                  {data.size}
                </span>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <span className="block font-medium text-gray-500 text-xs uppercase">
                  मोहर
                </span>
                <span className="font-bold text-gray-800 text-lg">
                  {data.direction}
                </span>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <span className="block font-medium text-gray-500 text-xs uppercase">
                  कोठाहरु
                </span>
                <span className="font-bold text-gray-800 line-clamp-1">
                  {data.requirements}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/"
            className={BUTTON_STYLES.secondary}
          >
            गृहपृष्ठ
          </Link>
          <a
            href={imageUrl}
            download="blueprint.png"
            className={`${BUTTON_STYLES.primary} shadow-lg shadow-blue-600/20`}
          >
            <Download className="w-4 h-4 mr-2" /> डाउनलोड गर्नुहोस्
          </a>
        </div>
      </div>
    </div>
  );
};

export default BlueprintResult;
