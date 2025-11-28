import { useLocation, Link, Navigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Download, CheckCircle } from "lucide-react";

const CostEstimationResult = () => {
  const location = useLocation();
  const result = location.state?.result;

  if (!result) {
    return <Navigate to="/cost-estimation" />;
  }

  return (
    <div className="max-w-4xl mx-auto p-4 py-8">
      <Link
        to="/cost-estimation"
        className="flex items-center text-gray-600 hover:text-blue-600 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> नयाँ अनुमान गर्नुहोस्
      </Link>

      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-green-50 p-6 border-b border-green-100 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              अनुमानित लागत विवरण
            </h2>
            <p className="text-green-700 text-sm">
              तपाईंको विवरणको आधारमा तयार पारिएको रिपोर्ट
            </p>
          </div>
        </div>

        <div className="p-8">
          <div className="prose prose-blue max-w-none text-gray-800">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </div>

        <div className="bg-gray-50 p-4 border-t flex justify-end">
          <button className="flex items-center bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            <Download className="w-4 h-4 mr-2" />
            PDF डाउनलोड
          </button>
        </div>
      </div>
    </div>
  );
};

export default CostEstimationResult;
