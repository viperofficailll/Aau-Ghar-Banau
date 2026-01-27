import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Home, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import type { LoginCredentials, RegisterRequest } from "../../types";
import { loginUser, registerUser } from "../../services/apiService";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  FORM_STYLES,
  ALERT_STYLES 
} from "../../utils/cardStyles";

type LoginFormData = {
  email: string;
  password: string;
};

type RegisterFormData = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber: string;
  image: FileList;
};

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();


  //for google login 
  const handleGoogleLogin = () => {
    // Redirect to backend Google OAuth endpoint
    window.location.href = "http://localhost:4000/api/v1/gharbanau/auth/google";
  };
  // Separate forms for login and register
  const loginForm = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const {
    register: registerRegister,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
    getValues: getRegisterValues,
    setError: setRegisterError,
    reset: resetRegisterForm,
  } = useForm<RegisterFormData>({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      image: undefined,
    },
  });

  const {
    register: loginRegister,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
    reset: resetLoginForm,
  } = loginForm;

  const loginMutation = useMutation({
    mutationFn: (creds: LoginCredentials) => loginUser(creds),
    onSuccess: () => {
      localStorage.setItem("isLoggedIn", "true");
      window.dispatchEvent(new Event("auth-change"));
      navigate("/choose");
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterRequest) => registerUser(data),
    onSuccess: (_data, variables) => {
      // Automatically log the user in after successful registration
      loginMutation.mutate({
        email: variables.email,
        password: variables.password,
      });
    },
  });

  const isLoading = loginMutation.isPending || registerMutation.isPending;
  const error = loginMutation.error || registerMutation.error;

  const onLoginSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  const onRegisterSubmit = (data: RegisterFormData) => {
    const imageFile = data.image?.[0];

    if (!imageFile) {
      setRegisterError("image", {
        type: "manual",
        message: "प्रोफाइल फोटो आवश्यक छ",
      });
      return;
    }

    const payload: RegisterRequest = {
      username: data.username,
      email: data.email,
      password: data.password,
      phoneNumber: data.phoneNumber,
      imageFile,
    };

    registerMutation.mutate(payload);
  };

  const handleToggleMode = () => {
    setIsLogin(!isLogin);
    resetLoginForm();
    resetRegisterForm();
    loginMutation.reset();
    registerMutation.reset();
  };

  const formSubmitHandler = isLogin
    ? handleLoginSubmit(onLoginSubmit)
    : handleRegisterSubmit(onRegisterSubmit);

  return (
    <div
      className={`${LAYOUT_STYLES.pageContainer} flex flex-col items-center justify-center`}
    >
      <div className="w-full max-w-md mb-6 flex justify-between items-center">
        <Link to="/" className={BUTTON_STYLES.back}>
          <ArrowLeft className="w-4 h-4 mr-2" /> गृहपृष्ठ (Home)
        </Link>
      </div>

      <div className="mb-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-blue-50 rounded-2xl">
            <Home className="w-10 h-10 text-blue-600" />
          </div>
        </div>
        <h1 className={TYPOGRAPHY_STYLES.pageTitle}>आउ घर बनाउ</h1>
        <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mt-2`}>
          तपाईंको निर्माण साथी
        </p>
      </div>

      <div className={`${FORM_STYLES.container} w-full max-w-md shadow-xl`}>
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 border-b pb-4">
          {isLogin ? "लग-इन (Login)" : "दर्ता गर्नुहोस् (Register)"}
        </h2>

        {error && (
          <div className={ALERT_STYLES.error}>
            <AlertCircle className="w-4 h-4 mr-2" />
            {isLogin
              ? "लग-इन असफल भयो। विवरण जाँच गर्नुहोस्।"
              : "दर्ता गर्न सकिएन। पुन: प्रयास गर्नुहोस्।"}
          </div>
        )}
        {/* Google Login Button - Only show in login mode */}
        {isLogin && (
          <div className="mb-6">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span className="font-medium text-gray-700">
                Google सँग लग-इन गर्नुहोस्
              </span>
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">वा</span>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={formSubmitHandler} className="space-y-5">
          {/* Username field - only for registration */}
          {!isLogin && (
            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                प्रयोगकर्ता नाम
              </label>
              <input
                type="text"
                {...registerRegister("username", {
                  required: "प्रयोगकर्ता नाम आवश्यक छ",
                  minLength: {
                    value: 5,
                    message: "प्रयोगकर्ता नाम कम्तिमा ५ अक्षर हुनुपर्छ",
                  },
                })}
                className={
                  registerErrors.username
                    ? FORM_STYLES.inputError
                    : FORM_STYLES.input
                }
                placeholder="ramsharma123"
              />
              {registerErrors.username && (
                <p className={TYPOGRAPHY_STYLES.errorText}>
                  {registerErrors.username.message}
                </p>
              )}
            </div>
          )}

          {/* Email field */}
          <div>
            <label className={TYPOGRAPHY_STYLES.formLabel}>इमेल (Email)</label>
            <input
              type="email"
              {...(isLogin
                ? loginRegister("email", {
                    required: "इमेल आवश्यक छ",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "वैध इमेल ठेगाना प्रविष्ट गर्नुहोस्",
                    },
                  })
                : registerRegister("email", {
                    required: "इमेल आवश्यक छ",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "वैध इमेल ठेगाना प्रविष्ट गर्नुहोस्",
                    },
                  }))}
              className={
                (isLogin ? loginErrors.email : registerErrors.email)
                  ? FORM_STYLES.inputError
                  : FORM_STYLES.input
              }
              placeholder="example@email.com"
            />
            {(isLogin ? loginErrors.email : registerErrors.email) && (
              <p className={TYPOGRAPHY_STYLES.errorText}>
                {(isLogin ? loginErrors.email : registerErrors.email)?.message}
              </p>
            )}
          </div>

          {/* Phone field - only for registration */}
          {!isLogin && (
            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>फोन नम्बर</label>
              <input
                type="text"
                {...registerRegister("phoneNumber", {
                  required: "फोन नम्बर आवश्यक छ",
                  pattern: {
                    value: /^\d{10}$/,
                    message: "फोन नम्बर ठीक १० अंक हुनुपर्छ",
                  },
                })}
                className={
                  registerErrors.phoneNumber
                    ? FORM_STYLES.inputError
                    : FORM_STYLES.input
                }
                placeholder="9800000000"
              />
              {registerErrors.phoneNumber && (
                <p className={TYPOGRAPHY_STYLES.errorText}>
                  {registerErrors.phoneNumber.message}
                </p>
              )}
            </div>
          )}

          {/* Profile image field - only for registration */}
          {!isLogin && (
            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                प्रोफाइल फोटो
              </label>
              <input
                type="file"
                accept="image/*"
                {...registerRegister("image", {
                  required: "प्रोफाइल फोटो आवश्यक छ",
                })}
                className={
                  registerErrors.image
                    ? FORM_STYLES.inputError
                    : FORM_STYLES.input
                }
              />
              {registerErrors.image && (
                <p className={TYPOGRAPHY_STYLES.errorText}>
                  {registerErrors.image.message}
                </p>
              )}
            </div>
          )}

          {/* Password field */}
          <div>
            <label className={TYPOGRAPHY_STYLES.formLabel}>
              पासवर्ड (Password)
            </label>
            <input
              type="password"
              {...(isLogin
                ? loginRegister("password", {
                    required: "पासवर्ड आवश्यक छ",
                    minLength: {
                      value: 1,
                      message: "पासवर्ड आवश्यक छ",
                    },
                  })
                : registerRegister("password", {
                    required: "पासवर्ड आवश्यक छ",
                    minLength: {
                      value: 8,
                      message: "पासवर्ड कम्तिमा ८ अक्षर हुनुपर्छ",
                    },
                  }))}
              className={
                (isLogin ? loginErrors.password : registerErrors.password)
                  ? FORM_STYLES.inputError
                  : FORM_STYLES.input
              }
              placeholder="••••••••"
            />
            {(isLogin ? loginErrors.password : registerErrors.password) && (
              <p className={TYPOGRAPHY_STYLES.errorText}>
                {
                  (isLogin ? loginErrors.password : registerErrors.password)
                    ?.message
                }
              </p>
            )}
          </div>

          {/* Confirm Password - only for registration */}
          {!isLogin && (
            <div>
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                पासवर्ड पुष्टि गर्नुहोस्
              </label>
              <input
                type="password"
                {...registerRegister("confirmPassword", {
                  required: "पासवर्ड पुष्टि आवश्यक छ",
                  validate: (value) =>
                    value === getRegisterValues("password") ||
                    "पासवर्ड मेल खाएन",
                })}
                className={
                  registerErrors.confirmPassword
                    ? FORM_STYLES.inputError
                    : FORM_STYLES.input
                }
                placeholder="••••••••"
              />
              {registerErrors.confirmPassword && (
                <p className={TYPOGRAPHY_STYLES.errorText}>
                  {registerErrors.confirmPassword.message}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={`${BUTTON_STYLES.submit} shadow-lg shadow-blue-500/30 mt-2 disabled:opacity-70 disabled:cursor-not-allowed`}
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
                <span>{isLogin ? "लग-इन गर्दै..." : "खाता खोल्दै..."}</span>
              </>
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
            className={`${TYPOGRAPHY_STYLES.link} font-bold hover:underline ml-1`}
          >
            {isLogin ? "दर्ता गर्नुहोस्" : "लग-इन गर्नुहोस्"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
