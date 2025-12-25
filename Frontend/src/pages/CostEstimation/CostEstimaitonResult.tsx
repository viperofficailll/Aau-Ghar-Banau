import { useLocation, Link, Navigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Download, CheckCircle } from "lucide-react";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES 
} from "../../utils/cardStyles";

const CostEstimationResult = () => {
  const location = useLocation();
  const result = location.state?.result;

  if (!result) {
    return <Navigate to="/cost-estimation" />;
  }

  return (
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        <Link
          to="/cost-estimation"
          className={`${TYPOGRAPHY_STYLES.link} flex items-center mb-6`}
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> नयाँ अनुमान गर्नुहोस्
        </Link>

        <div className={`${FORM_STYLES.container} overflow-hidden shadow-lg`}>
          <div className="bg-green-50 p-6 border-b border-green-100 flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h2 className={TYPOGRAPHY_STYLES.pageTitle}>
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
            <button className={BUTTON_STYLES.primary}>
              <Download className="w-4 h-4 mr-2" />
              PDF डाउनलोड
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostEstimationResult;
