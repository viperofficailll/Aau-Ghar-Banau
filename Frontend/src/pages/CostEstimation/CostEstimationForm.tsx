import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { getCostEstimation } from "../../services/apiService";
import type { CostEstimationParams } from "../../types";
import { Loader2, ArrowLeft } from "lucide-react";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES 
} from "../../utils/cardStyles";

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
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className={TYPOGRAPHY_STYLES.pageTitle}>
              लागत अनुमान (Cost Estimation)
            </h2>
            <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mt-1`}>आफ्नो घरको विवरण भर्नुहोस्।</p>
          </div>
          <Link
            to="/choose"
            className={BUTTON_STYLES.back}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> पछाडि जानुहोस्
          </Link>
        </div>

        <div className={FORM_STYLES.container}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                जग्गाको क्षेत्रफल (Area in Sq. Ft)
              </label>
              <input
                type="number"
                {...register("area", {
                  required: true,
                  min: 100,
                  valueAsNumber: true,
                })}
                className={FORM_STYLES.input}
                placeholder="उदाहरण: 1000"
              />
              {errors.area && (
                <span className={TYPOGRAPHY_STYLES.errorText}>
                  क्षेत्रफल आवश्यक छ (कम्तिमा १०० sq ft)
                </span>
              )}
            </div>

            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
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
                className={FORM_STYLES.input}
                placeholder="उदाहरण: 2.5"
              />
              {errors.floors && (
                <span className={TYPOGRAPHY_STYLES.errorText}>
                  तल्ला संख्या आवश्यक छ
                </span>
              )}
            </div>

            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                निर्माण गुणस्तर (Quality)
              </label>
              <select
                {...register("quality", { required: true })}
                className={FORM_STYLES.select}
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
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                स्थान (Location Details)
              </label>
              <input
                type="text"
                {...register("location", { required: true })}
                className={FORM_STYLES.input}
                placeholder="उदाहरण: काठमाण्डौ, रिङ रोड भन्दा बाहिर"
              />
              {errors.location && (
                <span className={TYPOGRAPHY_STYLES.errorText}>स्थान आवश्यक छ</span>
              )}
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className={`${BUTTON_STYLES.submit} disabled:opacity-50 disabled:cursor-not-allowed`}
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
    </div>
  );
};

export default CostEstimationForm;
