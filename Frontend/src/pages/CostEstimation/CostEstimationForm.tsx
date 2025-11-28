import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { getCostEstimation } from "../../services/apiService";
import type { CostEstimationParams } from "../../types";
import { Loader2, ArrowLeft } from "lucide-react";

const CostEstimationForm = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CostEstimationParams>();

  const mutation = useMutation({
    mutationFn: (data: CostEstimationParams) => getCostEstimation(data),
    onSuccess: (data) => {
      navigate("/cost-estimationresult", { state: { result: data } });
    },
  });

  const onSubmit = (data: CostEstimationParams) => {
    mutation.mutate(data);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 py-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            लागत अनुमान (Cost Estimation)
          </h2>
          <p className="text-gray-500 mt-1">आफ्नो घरको विवरण भर्नुहोस्।</p>
        </div>
        <Link
          to="/choose"
          className="flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> पछाडि जानुहोस्
        </Link>
      </div>

      <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              जग्गाको क्षेत्रफल (Area in Sq. Ft)
            </label>
            <input
              type="number"
              {...register("area", {
                required: true,
                min: 100,
                valueAsNumber: true,
              })}
              className="w-full p-3 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-900 bg-white"
              placeholder="उदाहरण: 1000"
            />
            {errors.area && (
              <span className="text-red-500 text-xs">
                क्षेत्रफल आवश्यक छ (कम्तिमा १०० sq ft)
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              तल्ला संख्या (Number of Floors)
            </label>
            <input
              type="number"
              step="0.5"
              {...register("floors", {
                required: true,
                min: 1,
                valueAsNumber: true,
              })}
              className="w-full p-3 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-900 bg-white"
              placeholder="उदाहरण: 2.5"
            />
            {errors.floors && (
              <span className="text-red-500 text-xs">
                तल्ला संख्या आवश्यक छ
              </span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              निर्माण गुणस्तर (Quality)
            </label>
            <select
              {...register("quality", { required: true })}
              className="w-full p-3 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none bg-white text-gray-900"
            >
              <option value="Budget" className="text-gray-900">
                सस्तो (Budget)
              </option>
              <option value="Standard" className="text-gray-900">
                मध्यम (Standard)
              </option>
              <option value="Premium" className="text-gray-900">
                महँगो (Premium)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              स्थान (Location Details)
            </label>
            <input
              type="text"
              {...register("location", { required: true })}
              className="w-full p-3 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 bg-white"
              placeholder="उदाहरण: काठमाण्डौ, रिङ रोड भन्दा बाहिर"
            />
            {errors.location && (
              <span className="text-red-500 text-xs">स्थान आवश्यक छ</span>
            )}
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors flex justify-center items-center font-bold"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="animate-spin mr-2 h-5 w-5" />
                गणना गर्दैछ...
              </>
            ) : (
              "अनुमान गर्नुहोस्"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CostEstimationForm;
