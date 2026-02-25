import { useState } from "react";
import { Link, useLocation, Navigate, useNavigate } from "react-router-dom";
import { Home, Download, FileImage, X, ZoomIn, ZoomOut } from "lucide-react";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES,
  getCardClasses
} from "../../utils/cardStyles";
import type { GenerateResult, ClassifyResult, RecommendResult } from "../../types/ai";

type ResultType = 'generate' | 'classify' | 'recommend';

interface LocationState {
  resultType: ResultType;
  data: GenerateResult | ClassifyResult | RecommendResult;
}

const BlueprintResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState | null;
  
  // Fullscreen image modal state
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [imageZoom, setImageZoom] = useState<number>(1);

  // Redirect to BlueprintForm if no result data exists
  if (!state || !state.data) {
    return <Navigate to="/blueprint" />;
  }

  const { resultType, data } = state;

  // Helper function to download image
  const handleDownload = (imageData: string, filename: string) => {
    const link = document.createElement('a');
    link.href = imageData;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper function to navigate to Classify tab with optional image
  const handleClassifyThis = (imageData?: string) => {
    navigate('/blueprint', {
      state: {
        activeTab: 'classify',
        preloadImage: imageData
      }
    });
  };

  // Helper function to ensure base64 image has proper data URI prefix
  const formatBase64Image = (base64String: string): string => {
    if (!base64String) return '';
    // If already has data URI prefix, return as is
    if (base64String.startsWith('data:image')) {
      return base64String;
    }
    // Add data URI prefix for PNG images
    return `data:image/png;base64,${base64String}`;
  };

  // Fullscreen image modal handlers
  const openFullscreen = (imageData: string) => {
    setFullscreenImage(formatBase64Image(imageData));
    setImageZoom(1);
  };

  const closeFullscreen = () => {
    setFullscreenImage(null);
    setImageZoom(1);
  };

  const zoomIn = () => {
    setImageZoom(prev => Math.min(prev + 0.25, 3));
  };

  const zoomOut = () => {
    setImageZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  // Render Generate result with dual display (GAN + KNN recommendations)
  const renderGenerateResult = () => {
    const generateData = data as GenerateResult;
    
    return (
      <div className="space-y-8">
        {/* Dual Result Display: GAN left, KNN right on desktop, stacked on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Section: GAN Generated Blueprint */}
          <div className={FORM_STYLES.container}>
            <h3 className={TYPOGRAPHY_STYLES.sectionHeading}>
              AI उत्पन्न नक्सा (AI Generated Blueprint)
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              GAN मोडेल (GAN Model)
            </p>
            
            {/* GAN Image Display */}
            <div 
              className="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100 shadow-md mb-4 cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => openFullscreen(generateData.ganImage)}
            >
              <img
                src={formatBase64Image(generateData.ganImage)}
                alt="GAN Generated Blueprint"
                className="w-full h-full object-contain"
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-20">
                <ZoomIn className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Download and Classify Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => handleDownload(formatBase64Image(generateData.ganImage), 'blueprint.png')}
                className={BUTTON_STYLES.primary}
              >
                <Download className="w-4 h-4" />
                डाउनलोड गर्नुहोस् (Download)
              </button>
              <button
                onClick={() => handleClassifyThis(formatBase64Image(generateData.ganImage))}
                className={BUTTON_STYLES.secondary}
              >
                <FileImage className="w-4 h-4" />
                वर्गीकरण गर्नुहोस् (Classify This)
              </button>
            </div>
          </div>

          {/* Right Section: KNN Recommendations */}
          <div className={FORM_STYLES.container}>
            <h3 className={TYPOGRAPHY_STYLES.sectionHeading}>
              समान नक्साहरू (Similar Blueprints)
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              KNN सिफारिसहरू (KNN Recommendations)
            </p>

            {/* Display up to 3 KNN recommendations */}
            <div className="space-y-4">
              {generateData.recommendations.slice(0, 3).map((rec, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  {/* Recommendation Image */}
                  <div 
                    className="relative aspect-video w-full overflow-hidden rounded-lg bg-gray-100 mb-3 cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => openFullscreen(rec.image)}
                  >
                    <img
                      src={formatBase64Image(rec.image)}
                      alt={`Recommendation ${index + 1}`}
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-20">
                      <ZoomIn className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Match Score */}
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold text-gray-700">
                      मिलान स्कोर (Match Score)
                    </span>
                    <span className="text-lg font-bold text-blue-600">
                      {rec.match_score.toFixed(1)}%
                    </span>
                  </div>

                  {/* Specifications */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500">वर्ग फुट:</span>
                      <span className="ml-1 font-medium">{rec.SquareFeet}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">शयनकक्ष:</span>
                      <span className="ml-1 font-medium">{rec.Beds}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">बाथरूम:</span>
                      <span className="ml-1 font-medium">{rec.Baths}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">ग्यारेज:</span>
                      <span className="ml-1 font-medium">{rec.Garages}</span>
                    </div>
                  </div>

                  {/* Download Button */}
                  <button
                    onClick={() => handleDownload(formatBase64Image(rec.image), `recommendation-${index + 1}.png`)}
                    className="mt-3 w-full text-sm bg-blue-50 text-blue-600 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors duration-300 flex items-center justify-center gap-2"
                  >
                    <Download className="w-3 h-3" />
                    डाउनलोड गर्नुहोस् (Download)
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render Classify result
  const renderClassifyResult = () => {
    const classifyData = data as ClassifyResult;
    
    return (
      <div className={FORM_STYLES.container}>
        <h3 className={TYPOGRAPHY_STYLES.sectionHeading}>
          वर्गीकरण परिणाम (Classification Results)
        </h3>

        {/* Single-column layout with uploaded image and predictions */}
        <div className="space-y-6">
          {/* Uploaded Image */}
          <div>
            <p className="text-sm text-gray-500 mb-3">
              अपलोड गरिएको नक्सा (Uploaded Blueprint)
            </p>
            <div 
              className="relative aspect-video w-full overflow-hidden rounded-lg bg-gray-100 shadow-md cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => openFullscreen(classifyData.uploadedImage)}
            >
              <img
                src={classifyData.uploadedImage}
                alt="Uploaded Blueprint"
                className="w-full h-full object-contain"
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-20">
                <ZoomIn className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Predictions Grid */}
          <div>
            <p className="text-sm text-gray-500 mb-3">
              भविष्यवाणी विवरण (Predicted Specifications)
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Square Feet */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <span className="block text-xs font-medium text-gray-600 mb-1">
                  वर्ग फुट (Square Feet)
                </span>
                <span className="text-2xl font-bold text-gray-800">
                  {classifyData.predictions.SquareFeet}
                </span>
              </div>

              {/* Bedrooms */}
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <span className="block text-xs font-medium text-gray-600 mb-1">
                  शयनकक्ष (Bedrooms)
                </span>
                <span className="text-2xl font-bold text-gray-800">
                  {classifyData.predictions.Beds}
                </span>
              </div>

              {/* Bathrooms */}
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <span className="block text-xs font-medium text-gray-600 mb-1">
                  बाथरूम (Bathrooms)
                </span>
                <span className="text-2xl font-bold text-gray-800">
                  {classifyData.predictions.Baths.toFixed(1)}
                </span>
              </div>

              {/* Garages */}
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <span className="block text-xs font-medium text-gray-600 mb-1">
                  ग्यारेज (Garages)
                </span>
                <span className="text-2xl font-bold text-gray-800">
                  {classifyData.predictions.Garages}
                </span>
              </div>
            </div>
          </div>

          {/* Validation Confidence (if available) */}
          {classifyData.validationConfidence !== undefined && (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <span className="text-sm text-gray-600">
                विश्वास स्तर (Confidence Level):
              </span>
              <span className="ml-2 text-lg font-semibold text-blue-600">
                {(classifyData.validationConfidence * 100).toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render Recommend result
  const renderRecommendResult = () => {
    const recommendData = data as RecommendResult;
    
    // Sort recommendations by match score descending
    const sortedRecommendations = [...recommendData.recommendations]
      .sort((a, b) => b.match_score - a.match_score)
      .slice(0, 6); // Display up to 6 recommendations

    return (
      <div className={FORM_STYLES.container}>
        <h3 className={TYPOGRAPHY_STYLES.sectionHeading}>
          सिफारिस गरिएका नक्साहरू (Recommended Blueprints)
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          {sortedRecommendations.length} नक्साहरू फेला परे ({sortedRecommendations.length} blueprints found)
        </p>

        {/* Responsive grid: 1 col mobile, 2 cols tablet, 3 cols desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedRecommendations.map((rec, index) => (
            <div 
              key={index} 
              className={`${getCardClasses('blue')} p-0 overflow-hidden`}
            >
              {/* Recommendation Image */}
              <div 
                className="relative aspect-square w-full overflow-hidden bg-gray-100 cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => openFullscreen(rec.image)}
              >
                <img
                  src={formatBase64Image(rec.image)}
                  alt={`Recommendation ${index + 1}`}
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black bg-opacity-20">
                  <ZoomIn className="w-8 h-8 text-white" />
                </div>
              </div>

              {/* Card Content */}
              <div className="p-4">
                {/* Match Score */}
                <div className="flex justify-between items-center mb-3 pb-3 border-b border-gray-200">
                  <span className="text-sm font-semibold text-gray-700">
                    मिलान स्कोर (Match)
                  </span>
                  <span className="text-xl font-bold text-blue-600">
                    {rec.match_score.toFixed(1)}%
                  </span>
                </div>

                {/* Specifications */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">वर्ग फुट (Square Feet)</span>
                    <span className="font-semibold text-gray-800">{rec.SquareFeet}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">शयनकक्ष (Bedrooms)</span>
                    <span className="font-semibold text-gray-800">{rec.Beds}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">बाथरूम (Bathrooms)</span>
                    <span className="font-semibold text-gray-800">{rec.Baths}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">ग्यारेज (Garages)</span>
                    <span className="font-semibold text-gray-800">{rec.Garages}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleDownload(formatBase64Image(rec.image), `recommendation-${index + 1}.png`)}
                    className="w-full text-sm bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors duration-300 flex items-center justify-center gap-2"
                  >
                    <Download className="w-3 h-3" />
                    डाउनलोड गर्नुहोस् (Download)
                  </button>
                  <button
                    onClick={() => handleClassifyThis(formatBase64Image(rec.image))}
                    className="w-full text-sm bg-gray-100 text-gray-700 py-2 px-3 rounded-lg hover:bg-gray-200 transition-colors duration-300 flex items-center justify-center gap-2"
                  >
                    <FileImage className="w-3 h-3" />
                    वर्गीकरण गर्नुहोस् (Classify This)
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileImage className="w-10 h-10 text-green-600" />
          </div>
          <h2 className={TYPOGRAPHY_STYLES.pageTitle}>
            {resultType === 'generate' && 'नक्सा तयार भयो! (Blueprint Ready)'}
            {resultType === 'classify' && 'वर्गीकरण पूर्ण भयो! (Classification Complete)'}
            {resultType === 'recommend' && 'सिफारिसहरू फेला परे! (Recommendations Found)'}
          </h2>
          <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mb-6`}>
            {resultType === 'generate' && 'तपाईंको आवश्यकता अनुसारको नक्सा AI द्वारा तयार पारिएको छ।'}
            {resultType === 'classify' && 'तपाईंको नक्साको विश्लेषण सफलतापूर्वक सम्पन्न भयो।'}
            {resultType === 'recommend' && 'तपाईंको आवश्यकता अनुसारका समान नक्साहरू फेला परे।'}
          </p>
        </div>

        {/* Result Content */}
        {resultType === 'generate' && renderGenerateResult()}
        {resultType === 'classify' && renderClassifyResult()}
        {resultType === 'recommend' && renderRecommendResult()}

        {/* Navigation Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
          <Link
            to="/"
            className={BUTTON_STYLES.secondary}
          >
            <Home className="w-4 h-4" />
            गृहपृष्ठ (Home)
          </Link>
          <Link
            to="/blueprint"
            className={BUTTON_STYLES.primary}
          >
            नयाँ खोजी (New Search)
          </Link>
        </div>
      </div>

      {/* Fullscreen Image Modal */}
      {fullscreenImage && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center p-4"
          onClick={closeFullscreen}
        >
          {/* Close Button */}
          <button
            onClick={closeFullscreen}
            className="absolute top-4 right-4 p-3 bg-red-600 hover:bg-red-700 rounded-full text-white transition-all z-10 shadow-lg"
            aria-label="Close fullscreen"
          >
            <X className="w-8 h-8" />
          </button>

          {/* Zoom Controls */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-white bg-opacity-20 rounded-full p-2 z-10">
            <button
              onClick={(e) => {
                e.stopPropagation();
                zoomOut();
              }}
              className="p-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full text-white transition-all"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            <span className="px-4 py-2 text-white font-medium">
              {Math.round(imageZoom * 100)}%
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                zoomIn();
              }}
              className="p-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full text-white transition-all"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
          </div>

          {/* Image Container */}
          <div 
            className="max-w-7xl max-h-full overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={fullscreenImage}
              alt="Fullscreen Blueprint"
              className="w-auto h-auto max-w-none transition-transform duration-300"
              style={{ 
                transform: `scale(${imageZoom})`,
                cursor: imageZoom > 1 ? 'move' : 'default'
              }}
            />
          </div>

          {/* Instructions */}
          <div className="absolute top-4 left-4 bg-white bg-opacity-20 rounded-lg p-3 text-white text-sm">
            <p>क्लिक गरेर बन्द गर्नुहोस् (Click to close)</p>
            <p>जुम नियन्त्रण (Zoom controls) तल</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlueprintResult;
