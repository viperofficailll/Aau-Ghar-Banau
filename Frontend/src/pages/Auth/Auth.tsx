import  { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Home, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import type { LoginCredentials, RegisterData } from "../../types";
import { loginUser, registerUser } from "../../services/apiService";

type LoginFormData = {
  email: string;
  password: string;
};

type RegisterFormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  address: string;
};

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  // Separate forms for login and register
  const loginForm = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterFormData>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      address: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: (creds: LoginCredentials) => loginUser(creds),
    onSuccess: () => {
      localStorage.setItem("isLoggedIn", "true");
      window.dispatchEvent(new Event("auth-change"));
      navigate("/");
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterData) => registerUser(data),
    onSuccess: () => {
      localStorage.setItem("isLoggedIn", "true");
      window.dispatchEvent(new Event("auth-change"));
      navigate("/");
    },
  });

  const isLoading = loginMutation.isPending || registerMutation.isPending;
  const error = loginMutation.error || registerMutation.error;

  const onLoginSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  const onRegisterSubmit = (data: RegisterFormData) => {
    // Remove confirmPassword before sending to API
    const { confirmPassword, ...registerData } = data;
    registerMutation.mutate(registerData as RegisterData);
  };

  const handleToggleMode = () => {
    setIsLogin(!isLogin);
    loginForm.reset();
    registerForm.reset();
    loginMutation.reset();
    registerMutation.reset();
  };

  // Get the active form
  const activeForm = isLogin ? loginForm : registerForm;
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = activeForm;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-full max-w-md mb-6 flex justify-between items-center">
        <Link
          to="/"
          className="flex items-center text-gray-600 hover:text-blue-600 transition-colors text-sm font-medium bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> गृहपृष्ठ (Home)
        </Link>
      </div>

      <div className="mb-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-blue-50 rounded-2xl">
            <Home className="w-10 h-10 text-blue-600" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-800">आउ घर बनाउ</h1>
        <p className="text-gray-500 mt-2">तपाईंको निर्माण साथी</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 border-b pb-4">
          {isLogin ? "लग-इन (Login)" : "दर्ता गर्नुहोस् (Register)"}
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center">
            <AlertCircle className="w-4 h-4 mr-2" />
            {isLogin
              ? "लग-इन असफल भयो। विवरण जाँच गर्नुहोस्।"
              : "दर्ता गर्न सकिएन। पुन: प्रयास गर्नुहोस्।"}
          </div>
        )}

        <form
          onSubmit={handleSubmit(isLogin ? onLoginSubmit : onRegisterSubmit)}
          className="space-y-5"
        >
          {/* Name field - only for registration */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                पूरा नाम
              </label>
              <input
                type="text"
                {...register("name", {
                  required: "नाम आवश्यक छ",
                  minLength: {
                    value: 2,
                    message: "नाम कम्तिमा २ अक्षर हुनुपर्छ",
                  },
                })}
                className={`w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white ${
                  errors.name ? "border-red-500" : "border-gray-200"
                }`}
                placeholder="Ram Sharma"
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>
          )}

          {/* Email field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              इमेल (Email)
            </label>
            <input
              type="email"
              {...register("email", {
                required: "इमेल आवश्यक छ",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "वैध इमेल ठेगाना प्रविष्ट गर्नुहोस्",
                },
              })}
              className={`w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white ${
                errors.email ? "border-red-500" : "border-gray-200"
              }`}
              placeholder="example@email.com"
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Phone field - only for registration */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                फोन नम्बर
              </label>
              <input
                type="text"
                {...register("phone", {
                  required: "फोन नम्बर आवश्यक छ",
                  pattern: {
                    value: /^[0-9]{7,15}$/,
                    message: "वैध फोन नम्बर प्रविष्ट गर्नुहोस्",
                  },
                })}
                className={`w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white ${
                  errors.phone ? "border-red-500" : "border-gray-200"
                }`}
                placeholder="9800000000"
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>
          )}

          {/* Address field - only for registration */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ठेगाना
              </label>
              <input
                type="text"
                {...register("address", {
                  required: "ठेगाना आवश्यक छ",
                  minLength: {
                    value: 3,
                    message: "ठेगाना कम्तिमा ३ अक्षर हुनुपर्छ",
                  },
                })}
                className={`w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white ${
                  errors.address ? "border-red-500" : "border-gray-200"
                }`}
                placeholder="Kathmandu, Nepal"
              />
              {errors.address && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.address.message}
                </p>
              )}
            </div>
          )}

          {/* Password field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              पासवर्ड (Password)
            </label>
            <input
              type="password"
              {...register("password", {
                required: "पासवर्ड आवश्यक छ",
                minLength: {
                  value: 6,
                  message: "पासवर्ड कम्तिमा ६ अक्षर हुनुपर्छ",
                },
              })}
              className={`w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white ${
                errors.password ? "border-red-500" : "border-gray-200"
              }`}
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password - only for registration */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                पासवर्ड पुष्टि गर्नुहोस्
              </label>
              <input
                type="password"
                {...register("confirmPassword", {
                  required: "पासवर्ड पुष्टि आवश्यक छ",
                  validate: (value) =>
                    value === watch("password") || "पासवर्ड मेल खाएन",
                })}
                className={`w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white ${
                  errors.confirmPassword ? "border-red-500" : "border-gray-200"
                }`}
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-bold shadow-lg shadow-blue-500/30 mt-2 flex justify-center items-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : isLogin ? (
              "लग-इन गर्नुहोस्"
            ) : (
              "खाता खोल्नुहोस्"
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-600 pt-6 border-t">
          {isLogin ? "खाता छैन? " : "पहिले नै खाता छ? "}
          <button
            onClick={handleToggleMode}
            className="text-blue-600 font-bold hover:underline ml-1"
          >
            {isLogin ? "दर्ता गर्नुहोस्" : "लग-इन गर्नुहोस्"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
