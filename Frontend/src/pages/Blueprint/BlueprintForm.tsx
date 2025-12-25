import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { getBlueprint } from "../../services/apiService";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES,
  ALERT_STYLES 
} from "../../utils/cardStyles";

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
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className={TYPOGRAPHY_STYLES.pageTitle}>
              नक्सा डिजाइन (Blueprint Design)
            </h2>
            <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mt-1`}>
              तपाईंको आवश्यकता अनुसारको घरको नक्सा स्केच।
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
                प्लटको साइज (Plot Size)
              </label>
              <input
                {...register("size")}
                type="text"
                className={FORM_STYLES.input}
                placeholder="Example: 30x40 ft, 4 aana..."
                required
              />
            </div>

            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                कोठाको आवश्यकता (Requirements)
              </label>
              <textarea
                {...register("requirements")}
                className={FORM_STYLES.textarea}
                rows={4}
                placeholder="२ बेडरूम, १ किचन, पूजा कोठा..."
                required
              ></textarea>
            </div>

            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                मोहर (Facing Direction)
              </label>
              <select
                {...register("direction")}
                className={FORM_STYLES.select}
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
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                कुनै विशेष अनुरोध? (Special Features)
              </label>
              <input
                {...register("special")}
                type="text"
                className={FORM_STYLES.input}
                placeholder="Baranda, Garden, Parking..."
              />
            </div>

            {mutation.isError && (
              <div className={ALERT_STYLES.error}>
                <AlertCircle className="w-4 h-4 mr-2" />
                डिजाइन तयार गर्न समस्या भयो। कृपया पुन: प्रयास गर्नुहोस्।
              </div>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className={`${BUTTON_STYLES.submit} bg-green-600 hover:bg-green-700 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed`}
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
    </div>
  );
};

export default BlueprintForm;
