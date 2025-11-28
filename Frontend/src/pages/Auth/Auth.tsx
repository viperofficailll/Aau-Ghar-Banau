import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Home, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import type { LoginCredentials, RegisterData } from "../../types";
import { loginUser, registerUser } from "../../services/apiService";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const navigate = useNavigate();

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.type === "email"
        ? "email"
        : e.target.type === "password"
        ? "password"
        : "name"]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      loginMutation.mutate({
        email: formData.email,
        password: formData.password,
      });
    } else {
      registerMutation.mutate(formData);
    }
  };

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

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                पूरा नाम
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white"
                placeholder="Ram Sharma"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              इमेल (Email)
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white"
              placeholder="example@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              पासवर्ड (Password)
            </label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-900 bg-white"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-bold shadow-lg shadow-blue-500/30 mt-2 flex justify-center items-center disabled:opacity-70"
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
            onClick={() => {
              setIsLogin(!isLogin);
              setFormData({ name: "", email: "", password: "" });
            }}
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
