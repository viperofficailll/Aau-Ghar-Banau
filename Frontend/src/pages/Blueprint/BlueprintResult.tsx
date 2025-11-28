import { Link, useLocation, Navigate } from "react-router-dom";
import { PenTool, Download } from "lucide-react";

const BlueprintResult = () => {
  const location = useLocation();
  const imageUrl = location.state?.imageUrl;
  const data = location.state?.data;

  if (!imageUrl) {
    return <Navigate to="/blueprint" />;
  }

  return (
    <div className="max-w-4xl mx-auto p-8 text-center mt-4">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <PenTool className="w-10 h-10 text-green-600" />
      </div>
      <h2 className="text-3xl font-bold text-gray-800 mb-4">
        नक्सा तयार भयो! (Blueprint Ready)
      </h2>
      <p className="text-gray-600 mb-8">
        तपाईंको आवश्यकता अनुसारको स्केच AI द्वारा तयार पारिएको छ।
      </p>

      <div className="bg-white p-4 shadow-xl rounded-xl border border-gray-200 mb-8">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-100">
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
          className="bg-gray-100 text-gray-800 px-8 py-3 rounded-lg hover:bg-gray-200 font-medium transition-colors"
        >
          गृहपृष्ठ
        </Link>
        <a
          href={imageUrl}
          download="blueprint.png"
          className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 flex items-center justify-center font-medium transition-colors shadow-lg shadow-blue-600/20"
        >
          <Download className="w-4 h-4 mr-2" /> डाउनलोड गर्नुहोस्
        </a>
      </div>
    </div>
  );
};

export default BlueprintResult;
