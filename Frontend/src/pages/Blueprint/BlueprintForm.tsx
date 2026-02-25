import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Loader2, Sparkles, ScanSearch, ThumbsUp, ArrowRight } from "lucide-react";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES,
  ACCESSIBILITY_STYLES,
  ANIMATION_STYLES
} from "../../utils/cardStyles";
import type { GenerateParams, RecommendParams } from "../../types/ai";
import { aiApi } from "../../services/aiApi";
import { handleApiError } from "../../utils/aiErrorHandler";

type TabType = 'generate' | 'classify' | 'recommend' | null;

const BlueprintForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // State management
  const [activeTab, setActiveTab] = useState<TabType>(null);
  const [generateParams, setGenerateParams] = useState<GenerateParams>({
    SquareFeet: 0,
    Beds: 0,
    Baths: 0,
    Garages: 0
  });
  const [classifyImage, setClassifyImage] = useState<File | null>(null);
  const [preloadedImagePreview, setPreloadedImagePreview] = useState<string | null>(null);
  const [recommendParams, setRecommendParams] = useState<RecommendParams>({
    SquareFeet: 0,
    Beds: 0,
    Baths: 0,
    Garages: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Validation errors
  const [generateErrors, setGenerateErrors] = useState<{
    SquareFeet?: string;
    Beds?: string;
    Baths?: string;
    Garages?: string;
  }>({});
  const [classifyError, setClassifyError] = useState<string>('');
  const [recommendErrors, setRecommendErrors] = useState<{
    SquareFeet?: string;
    Beds?: string;
    Baths?: string;
    Garages?: string;
  }>({});

  // Handle preloaded state from navigation (for "Classify This" functionality)
  useEffect(() => {
    const state = location.state as { activeTab?: TabType; preloadImage?: string } | null;
    if (state?.activeTab) {
      setActiveTab(state.activeTab);
    }
    
    // Convert base64 image to File object for classify tab
    if (state?.preloadImage) {
      const base64Image = state.preloadImage;
      setPreloadedImagePreview(base64Image);
      
      // Convert base64 to File
      fetch(base64Image)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], 'blueprint.png', { type: 'image/png' });
          setClassifyImage(file);
        })
        .catch(err => {
          console.error('Error converting base64 to file:', err);
        });
    }
  }, [location.state]);

  // Validation functions
  const validateGenerateForm = (): boolean => {
    const errors: typeof generateErrors = {};
    
    // Validate SquareFeet
    if (!generateParams.SquareFeet || isNaN(generateParams.SquareFeet)) {
      errors.SquareFeet = 'संख्या आवश्यक छ (Number required)';
    } else if (generateParams.SquareFeet <= 0) {
      errors.SquareFeet = 'सकारात्मक संख्या आवश्यक छ (Positive number required)';
    }
    
    // Validate Beds
    if (!generateParams.Beds || isNaN(generateParams.Beds)) {
      errors.Beds = 'संख्या आवश्यक छ (Number required)';
    } else if (generateParams.Beds <= 0) {
      errors.Beds = 'सकारात्मक संख्या आवश्यक छ (Positive number required)';
    }
    
    // Validate Baths
    if (!generateParams.Baths || isNaN(generateParams.Baths)) {
      errors.Baths = 'संख्या आवश्यक छ (Number required)';
    } else if (generateParams.Baths <= 0) {
      errors.Baths = 'सकारात्मक संख्या आवश्यक छ (Positive number required)';
    }
    
    // Validate Garages
    if (!generateParams.Garages || isNaN(generateParams.Garages)) {
      errors.Garages = 'संख्या आवश्यक छ (Number required)';
    } else if (generateParams.Garages <= 0) {
      errors.Garages = 'सकारात्मक संख्या आवश्यक छ (Positive number required)';
    }
    
    setGenerateErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateClassifyForm = (): boolean => {
    if (!classifyImage) {
      setClassifyError('छवि फाइल मात्र (Image files only)');
      return false;
    }
    
    const validTypes = ['image/png', 'image/jpg', 'image/jpeg'];
    if (!validTypes.includes(classifyImage.type)) {
      setClassifyError('छवि फाइल मात्र (Image files only)');
      return false;
    }
    
    setClassifyError('');
    return true;
  };

  const validateRecommendForm = (): boolean => {
    const errors: typeof recommendErrors = {};
    
    // Validate SquareFeet (non-negative)
    if (recommendParams.SquareFeet === undefined || recommendParams.SquareFeet === null || isNaN(recommendParams.SquareFeet)) {
      errors.SquareFeet = 'संख्या आवश्यक छ (Number required)';
    } else if (recommendParams.SquareFeet < 0) {
      errors.SquareFeet = 'सकारात्मक संख्या आवश्यक छ (Positive number required)';
    }
    
    // Validate Beds (non-negative)
    if (recommendParams.Beds === undefined || recommendParams.Beds === null || isNaN(recommendParams.Beds)) {
      errors.Beds = 'संख्या आवश्यक छ (Number required)';
    } else if (recommendParams.Beds < 0) {
      errors.Beds = 'सकारात्मक संख्या आवश्यक छ (Positive number required)';
    }
    
    // Validate Baths (non-negative)
    if (recommendParams.Baths === undefined || recommendParams.Baths === null || isNaN(recommendParams.Baths)) {
      errors.Baths = 'संख्या आवश्यक छ (Number required)';
    } else if (recommendParams.Baths < 0) {
      errors.Baths = 'सकारात्मक संख्या आवश्यक छ (Positive number required)';
    }
    
    // Validate Garages (non-negative)
    if (recommendParams.Garages === undefined || recommendParams.Garages === null || isNaN(recommendParams.Garages)) {
      errors.Garages = 'संख्या आवश्यक छ (Number required)';
    } else if (recommendParams.Garages < 0) {
      errors.Garages = 'सकारात्मक संख्या आवश्यक छ (Positive number required)';
    }
    
    setRecommendErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Form submission handlers
  const handleGenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateGenerateForm()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Call both generate and recommend APIs concurrently
      const [generateResponse, recommendResponse] = await Promise.all([
        aiApi.generate(generateParams),
        aiApi.recommend(generateParams)
      ]);

      // Navigate to result page with combined data
      navigate('/blueprint/result', {
        state: {
          resultType: 'generate',
          data: {
            ganImage: generateResponse.image,
            ganParams: generateResponse.parameters,
            recommendations: recommendResponse.recommendations
          }
        }
      });
    } catch (err: any) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClassifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateClassifyForm()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await aiApi.classify(classifyImage!);

      // Navigate to result page with classification data
      navigate('/blueprint/result', {
        state: {
          resultType: 'classify',
          data: {
            uploadedImage: URL.createObjectURL(classifyImage!),
            predictions: response.predictions,
            validationConfidence: response.validation_confidence
          }
        }
      });
    } catch (err: any) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecommendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRecommendForm()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await aiApi.recommend(recommendParams);

      // Navigate to result page with recommendation data
      navigate('/blueprint/result', {
        state: {
          resultType: 'recommend',
          data: {
            recommendations: response.recommendations,
            inputParams: recommendParams
          }
        }
      });
    } catch (err: any) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        {/* Header with back button */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className={TYPOGRAPHY_STYLES.pageTitle}>
              AI नक्सा सेवाहरू (AI Blueprint Services)
            </h2>
            <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mt-1`}>
              {activeTab === null 
                ? 'कृपया तलका मध्ये एक सेवा छान्नुहोस्'
                : 'नक्सा उत्पन्न गर्नुहोस्, वर्गीकरण गर्नुहोस्, वा सिफारिस प्राप्त गर्नुहोस्'}
            </p>
          </div>
          <Link
            to="/choose"
            className={BUTTON_STYLES.back}
          >
            <ArrowLeft className="w-4 h-4" /> पछाडि जानुहोस् (Go Back)
          </Link>
        </div>

        {/* Feature Selection Cards (shown when no tab is selected) */}
        {activeTab === null && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Recommend Card */}
            <div
              onClick={() => setActiveTab('recommend')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('recommend');
                }
              }}
              className={`bg-white p-6 rounded-2xl shadow-sm border border-transparent hover:border-purple-200 hover:shadow-purple-100 hover:-translate-y-1 hover:shadow-lg flex flex-col items-center gap-4 group cursor-pointer animate-in zoom-in-95 duration-500 transition-all ${ACCESSIBILITY_STYLES.focusRing}`}
              style={{ animationDelay: '0ms' }}
              role="button"
              tabIndex={0}
              aria-label="Navigate to Recommend Blueprint"
            >
              <div className="p-5 rounded-xl bg-purple-100 text-purple-600 group-hover:scale-110 transition-transform duration-300">
                <ThumbsUp className="w-8 h-8" />
              </div>
              <div className="text-center flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-purple-700 transition-colors">
                  सिफारिस गर्नुहोस् (Recommend)
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  समान नक्साहरू खोज्नुहोस् र सिफारिस पाउनुहोस्
                </p>
              </div>
              <div className="opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" aria-hidden="true">
                <ArrowRight className="w-6 h-6 text-gray-400" />
              </div>
            </div>

            {/* Classify Card */}
            <div
              onClick={() => setActiveTab('classify')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('classify');
                }
              }}
              className={`bg-white p-6 rounded-2xl shadow-sm border border-transparent hover:border-green-200 hover:shadow-green-100 hover:-translate-y-1 hover:shadow-lg flex flex-col items-center gap-4 group cursor-pointer animate-in zoom-in-95 duration-500 transition-all ${ACCESSIBILITY_STYLES.focusRing}`}
              style={{ animationDelay: '100ms' }}
              role="button"
              tabIndex={0}
              aria-label="Navigate to Classify Blueprint"
            >
              <div className="p-5 rounded-xl bg-green-100 text-green-600 group-hover:scale-110 transition-transform duration-300">
                <ScanSearch className="w-8 h-8" />
              </div>
              <div className="text-center flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-green-700 transition-colors">
                  वर्गीकरण गर्नुहोस् (Classify)
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  नक्सा अपलोड गरी विशेषताहरू पत्ता लगाउनुहोस्
                </p>
              </div>
              <div className="opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" aria-hidden="true">
                <ArrowRight className="w-6 h-6 text-gray-400" />
              </div>
            </div>

            {/* Generate Card */}
            <div
              onClick={() => setActiveTab('generate')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveTab('generate');
                }
              }}
              className={`bg-white p-6 rounded-2xl shadow-sm border border-transparent hover:border-blue-200 hover:shadow-blue-100 hover:-translate-y-1 hover:shadow-lg flex flex-col items-center gap-4 group cursor-pointer animate-in zoom-in-95 duration-500 transition-all ${ACCESSIBILITY_STYLES.focusRing}`}
              style={{ animationDelay: '200ms' }}
              role="button"
              tabIndex={0}
              aria-label="Navigate to Generate Blueprint"
            >
              <div className="p-5 rounded-xl bg-blue-100 text-blue-600 group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="text-center flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors">
                  उत्पन्न गर्नुहोस् (Generate)
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  AI ले नयाँ नक्सा डिजाइन उत्पन्न गर्नुहोस्
                </p>
              </div>
              <div className="opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" aria-hidden="true">
                <ArrowRight className="w-6 h-6 text-gray-400" />
              </div>
            </div>
          </div>
        )}

        {/* Form Container (shown when a tab is selected) */}
        {activeTab !== null && (
          <div className={FORM_STYLES.container}>
            {/* Back to selection button */}
            <button
              onClick={() => setActiveTab(null)}
              className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>सेवा परिवर्तन गर्नुहोस् (Change Service)</span>
            </button>

            {/* Tab Content */}
            <div className={ANIMATION_STYLES.cardEntrance}>
            {/* Generate Tab */}
            {activeTab === 'generate' && (
              <form className="space-y-6" onSubmit={handleGenerateSubmit}>
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    वर्ग फुट (Square Feet)
                  </label>
                  <input
                    type="number"
                    className={FORM_STYLES.input}
                    value={generateParams.SquareFeet || ''}
                    onChange={(e) => setGenerateParams({
                      ...generateParams,
                      SquareFeet: Number(e.target.value)
                    })}
                    placeholder="उदाहरण: 2000"
                    disabled={isLoading}
                  />
                  {generateErrors.SquareFeet && (
                    <p className="text-red-600 text-sm mt-1">{generateErrors.SquareFeet}</p>
                  )}
                </div>

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    शयनकक्ष (Bedrooms)
                  </label>
                  <input
                    type="number"
                    className={FORM_STYLES.input}
                    value={generateParams.Beds || ''}
                    onChange={(e) => setGenerateParams({
                      ...generateParams,
                      Beds: Number(e.target.value)
                    })}
                    placeholder="उदाहरण: 3"
                    disabled={isLoading}
                  />
                  {generateErrors.Beds && (
                    <p className="text-red-600 text-sm mt-1">{generateErrors.Beds}</p>
                  )}
                </div>

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    बाथरूम (Bathrooms)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    className={FORM_STYLES.input}
                    value={generateParams.Baths || ''}
                    onChange={(e) => setGenerateParams({
                      ...generateParams,
                      Baths: Number(e.target.value)
                    })}
                    placeholder="उदाहरण: 2.5"
                    disabled={isLoading}
                  />
                  {generateErrors.Baths && (
                    <p className="text-red-600 text-sm mt-1">{generateErrors.Baths}</p>
                  )}
                </div>

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    ग्यारेज (Garages)
                  </label>
                  <input
                    type="number"
                    className={FORM_STYLES.input}
                    value={generateParams.Garages || ''}
                    onChange={(e) => setGenerateParams({
                      ...generateParams,
                      Garages: Number(e.target.value)
                    })}
                    placeholder="उदाहरण: 2"
                    disabled={isLoading}
                  />
                  {generateErrors.Garages && (
                    <p className="text-red-600 text-sm mt-1">{generateErrors.Garages}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className={BUTTON_STYLES.submit}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      तयार हुँदैछ... (Generating...)
                    </span>
                  ) : (
                    'उत्पन्न गर्नुहोस् (Generate)'
                  )}
                </button>
              </form>
            )}

            {/* Classify Tab */}
            {activeTab === 'classify' && (
              <form className="space-y-6" onSubmit={handleClassifySubmit}>
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    नक्सा अपलोड गर्नुहोस् (Upload Blueprint)
                  </label>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg"
                    className={FORM_STYLES.input}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setClassifyImage(file);
                        setPreloadedImagePreview(null); // Clear preloaded preview when new file selected
                        setClassifyError(''); // Clear error on file selection
                      }
                    }}
                    disabled={isLoading}
                  />
                  {classifyImage && (
                    <p className="text-sm text-gray-600 mt-2">
                      चयनित फाइल: {classifyImage.name}
                    </p>
                  )}
                  
                  {/* Preview of preloaded or selected image */}
                  {(preloadedImagePreview || classifyImage) && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-500 mb-2">
                        पूर्वावलोकन (Preview):
                      </p>
                      <div className="relative w-full max-w-md mx-auto aspect-video overflow-hidden rounded-lg bg-gray-100 border-2 border-blue-200">
                        <img
                          src={preloadedImagePreview || (classifyImage ? URL.createObjectURL(classifyImage) : '')}
                          alt="Blueprint Preview"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      {preloadedImagePreview && (
                        <p className="text-sm text-blue-600 mt-2 text-center">
                          ✓ पहिलेको नक्सा लोड भयो (Previous blueprint loaded)
                        </p>
                      )}
                    </div>
                  )}
                  
                  {classifyError && (
                    <p className="text-red-600 text-sm mt-1">{classifyError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className={BUTTON_STYLES.submit}
                  disabled={isLoading || !classifyImage}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      विश्लेषण हुँदैछ... (Analyzing...)
                    </span>
                  ) : (
                    'वर्गीकरण गर्नुहोस् (Classify)'
                  )}
                </button>
              </form>
            )}

            {/* Recommend Tab */}
            {activeTab === 'recommend' && (
              <form className="space-y-6" onSubmit={handleRecommendSubmit}>
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    वर्ग फुट (Square Feet)
                  </label>
                  <input
                    type="number"
                    className={FORM_STYLES.input}
                    value={recommendParams.SquareFeet || ''}
                    onChange={(e) => setRecommendParams({
                      ...recommendParams,
                      SquareFeet: Number(e.target.value)
                    })}
                    placeholder="उदाहरण: 2000"
                    disabled={isLoading}
                  />
                  {recommendErrors.SquareFeet && (
                    <p className="text-red-600 text-sm mt-1">{recommendErrors.SquareFeet}</p>
                  )}
                </div>

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    शयनकक्ष (Bedrooms)
                  </label>
                  <input
                    type="number"
                    className={FORM_STYLES.input}
                    value={recommendParams.Beds || ''}
                    onChange={(e) => setRecommendParams({
                      ...recommendParams,
                      Beds: Number(e.target.value)
                    })}
                    placeholder="उदाहरण: 3"
                    disabled={isLoading}
                  />
                  {recommendErrors.Beds && (
                    <p className="text-red-600 text-sm mt-1">{recommendErrors.Beds}</p>
                  )}
                </div>

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    बाथरूम (Bathrooms)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    className={FORM_STYLES.input}
                    value={recommendParams.Baths || ''}
                    onChange={(e) => setRecommendParams({
                      ...recommendParams,
                      Baths: Number(e.target.value)
                    })}
                    placeholder="उदाहरण: 2.5"
                    disabled={isLoading}
                  />
                  {recommendErrors.Baths && (
                    <p className="text-red-600 text-sm mt-1">{recommendErrors.Baths}</p>
                  )}
                </div>

                <div>
                  <label className={TYPOGRAPHY_STYLES.formLabel}>
                    ग्यारेज (Garages)
                  </label>
                  <input
                    type="number"
                    className={FORM_STYLES.input}
                    value={recommendParams.Garages || ''}
                    onChange={(e) => setRecommendParams({
                      ...recommendParams,
                      Garages: Number(e.target.value)
                    })}
                    placeholder="उदाहरण: 2"
                    disabled={isLoading}
                  />
                  {recommendErrors.Garages && (
                    <p className="text-red-600 text-sm mt-1">{recommendErrors.Garages}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className={BUTTON_STYLES.submit}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      खोजी हुँदैछ... (Searching...)
                    </span>
                  ) : (
                    'सिफारिस गर्नुहोस् (Recommend)'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default BlueprintForm;
