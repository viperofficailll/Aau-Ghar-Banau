import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { get3DHouseConfig } from "../../services/apiService";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES,
  ALERT_STYLES 
} from "../../utils/cardStyles";

interface ThreeDHomeFormData {
  prompt: string;
  style: string;
}

const ThreeDHomeForm = () => {
  const { register, handleSubmit } = useForm<ThreeDHomeFormData>();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: ({ prompt, style }: { prompt: string; style: string }) =>
      get3DHouseConfig(prompt, style),
    onSuccess: (config, variables) => {
      navigate("/3d-homeresult", {
        state: { config, prompt: variables.prompt, style: variables.style },
      });
    },
  });

  const onSubmit = (data: ThreeDHomeFormData) => {
    mutation.mutate(data);
  };

  return (
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className={TYPOGRAPHY_STYLES.pageTitle}>
              थ्रीडी घर (3D House Generation)
            </h2>
            <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mt-1`}>
              तपाईंको कल्पनालाई थ्रीडीमा बदल्नुहोस्।
            </p>
          </div>
          <Link
            to="/choose"
            className={BUTTON_STYLES.back}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> पछाडि जानुहोस्
          </Link>
        </div>

        <div className={FORM_STYLES.container}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                शैली (Style)
              </label>
              <select
                {...register("style")}
                className={FORM_STYLES.select}
              >
                <option value="Modern" className="text-gray-900">
                  आधुनिक (Modern)
                </option>
                <option value="Luxury Villa" className="text-gray-900">
                  लक्जरी विला (Luxury Villa)
                </option>
                <option value="Traditional Nepali" className="text-gray-900">
                  परम्परागत नेपाली (Traditional Nepali)
                </option>
                <option value="Minimalist" className="text-gray-900">
                  मिनिमलिस्ट (Minimalist)
                </option>
                <option value="Cottage" className="text-gray-900">
                  कटेज (Cottage)
                </option>
              </select>
            </div>
            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                विवरण (Prompt)
              </label>
              <textarea
                {...register("prompt")}
                className={FORM_STYLES.textarea}
                rows={4}
                placeholder="A two story house with big glass windows, a small garden in front, and warm lighting..."
                required
              ></textarea>
              <p className="text-xs text-gray-500 mt-1">
                जति धेरै विवरण दिनुहुन्छ, उति राम्रो नतिजा आउँछ।
              </p>
            </div>

            {mutation.isError && (
              <div className={ALERT_STYLES.error}>
                <AlertCircle className="w-4 h-4 mr-2" />
                थ्रीडी मोडल बनाउन समस्या भयो। कृपया पुन: प्रयास गर्नुहोस्।
              </div>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className={`${BUTTON_STYLES.submit} bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 disabled:opacity-70`}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="animate-spin w-5 h-5 mr-2" />
                  सिर्जना गर्दै...
                </>
              ) : (
                "थ्रीडी मोडल बनाउनुहोस्"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ThreeDHomeForm;
