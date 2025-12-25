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
    <div className={`${LAYOUT_STYLES.pageContainer} flex flex-col items-center justify-center`}>
      <div className="w-full max-w-md mb-6 flex justify-between items-center">
        <Link
          to="/"
          className={BUTTON_STYLES.back}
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
        <h1 className={TYPOGRAPHY_STYLES.pageTitle}>आउ घर बनाउ</h1>
        <p className={`${TYPOGRAPHY_STYLES.pageSubtitle} mt-2`}>तपाईंको निर्माण साथी</p>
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
                className={registerErrors.username ? FORM_STYLES.inputError : FORM_STYLES.input}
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
            <label className={TYPOGRAPHY_STYLES.formLabel}>
              इमेल (Email)
            </label>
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
              <label className={TYPOGRAPHY_STYLES.formLabel}>
                फोन नम्बर
              </label>
              <input
                type="text"
                {...registerRegister("phoneNumber", {
                  required: "फोन नम्बर आवश्यक छ",
                  pattern: {
                    value: /^\d{10}$/,
                    message: "फोन नम्बर ठीक १० अंक हुनुपर्छ",
                  },
                })}
                className={registerErrors.phoneNumber ? FORM_STYLES.inputError : FORM_STYLES.input}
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
                className={registerErrors.image ? FORM_STYLES.inputError : FORM_STYLES.input}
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
                className={registerErrors.confirmPassword ? FORM_STYLES.inputError : FORM_STYLES.input}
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
