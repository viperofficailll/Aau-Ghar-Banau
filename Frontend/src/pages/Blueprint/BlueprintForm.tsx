import React from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { getBlueprint } from "../../services/apiService";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";

const BlueprintForm = () => {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: getBlueprint,
    onSuccess: (imageUrl, variables) => {
      navigate("/blueprintresult", { state: { imageUrl, data: variables } });
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 py-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            नक्सा डिजाइन (Blueprint Design)
          </h2>
          <p className="text-gray-500 mt-1">
            तपाईंको आवश्यकता अनुसारको घरको नक्सा स्केच।
          </p>
        </div>
        <Link
          to="/choose"
          className="flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> पछाडि जानुहोस्
        </Link>
      </div>

      <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              प्लटको साइज (Plot Size)
            </label>
            <input
              {...register("size")}
              type="text"
              className="w-full border p-3 rounded focus:ring-2 focus:ring-green-500 outline-none text-gray-900 bg-white"
              placeholder="Example: 30x40 ft, 4 aana..."
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              कोठाको आवश्यकता (Requirements)
            </label>
            <textarea
              {...register("requirements")}
              className="w-full border p-3 rounded focus:ring-2 focus:ring-green-500 outline-none text-gray-900 bg-white"
              rows={4}
              placeholder="२ बेडरूम, १ किचन, पूजा कोठा..."
              required
            ></textarea>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              मोहर (Facing Direction)
            </label>
            <select
              {...register("direction")}
              className="w-full border p-3 rounded focus:ring-2 focus:ring-green-500 outline-none bg-white text-gray-900"
            >
              <option value="East" className="text-gray-900">
                पूर्व (East)
              </option>
              <option value="West" className="text-gray-900">
                पश्चिम (West)
              </option>
              <option value="North" className="text-gray-900">
                उत्तर (North)
              </option>
              <option value="South" className="text-gray-900">
                दक्षिण (South)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              कुनै विशेष अनुरोध? (Special Features)
            </label>
            <input
              {...register("special")}
              type="text"
              className="w-full border p-3 rounded focus:ring-2 focus:ring-green-500 outline-none text-gray-900 bg-white"
              placeholder="Baranda, Garden, Parking..."
            />
          </div>

          {mutation.isError && (
            <div className="bg-red-50 text-red-600 p-3 rounded flex items-center">
              <AlertCircle className="w-4 h-4 mr-2" />
              डिजाइन तयार गर्न समस्या भयो। कृपया पुन: प्रयास गर्नुहोस्।
            </div>
          )}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-green-600 text-white font-bold py-3 rounded hover:bg-green-700 transition-colors flex justify-center items-center"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="animate-spin mr-2" /> डिजाइन तयार हुँदैछ...
              </>
            ) : (
              "डिजाइन तयार गर्नुहोस्"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BlueprintForm;
