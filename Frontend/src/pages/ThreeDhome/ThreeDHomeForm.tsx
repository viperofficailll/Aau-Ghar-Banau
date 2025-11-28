import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { get3DHouseConfig } from "../../services/apiService";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";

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
    <div className="max-w-3xl mx-auto p-4 py-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            थ्रीडी घर (3D House Generation)
          </h2>
          <p className="text-gray-500 mt-1">
            तपाईंको कल्पनालाई थ्रीडीमा बदल्नुहोस्।
          </p>
        </div>
        <Link
          to="/choose"
          className="flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> पछाडि जानुहोस्
        </Link>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              शैली (Style)
            </label>
            <select
              {...register("style")}
              className="w-full border p-3 rounded outline-none bg-white text-gray-900"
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
            <label className="block text-gray-700 font-medium mb-2">
              विवरण (Prompt)
            </label>
            <textarea
              {...register("prompt")}
              className="w-full border p-3 rounded outline-none text-gray-900 bg-white"
              rows={4}
              placeholder="A two story house with big glass windows, a small garden in front, and warm lighting..."
              required
            ></textarea>
            <p className="text-xs text-gray-500 mt-1">
              जति धेरै विवरण दिनुहुन्छ, उति राम्रो नतिजा आउँछ।
            </p>
          </div>

          {mutation.isError && (
            <div className="bg-red-50 text-red-600 p-3 rounded flex items-center">
              <AlertCircle className="w-4 h-4 mr-2" />
              थ्रीडी मोडल बनाउन समस्या भयो। कृपया पुन: प्रयास गर्नुहोस्।
            </div>
          )}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-purple-600 text-white font-bold py-3 rounded hover:bg-purple-700 transition-colors disabled:opacity-70 flex items-center justify-center"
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
  );
};

export default ThreeDHomeForm;
