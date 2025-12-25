import { useNavigate } from "react-router-dom";
import { Calculator, PenTool, Map, Box, ArrowRight } from "lucide-react";
import { ACCESSIBILITY_STYLES } from "../utils/cardStyles";

const Choose = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: "लागत अनुमान (Cost Estimation)",
      description: "तपाईंको घर बनाउन कति खर्च लाग्छ? यहाँ गणना गर्नुहोस्।",
      icon: Calculator,
      route: "/cost-estimation",
      color: "bg-blue-100 text-blue-600",
      hoverBorder: "hover:border-blue-200",
      hoverShadow: "hover:shadow-blue-100",
    },
    {
      title: "नक्सा डिजाइन (Blueprint)",
      description: "आफ्नो सपनाको घरको नक्सा यहाँ डिजाइन गर्नुहोस्।",
      icon: PenTool,
      route: "/blueprint",
      color: "bg-green-100 text-green-600",
      hoverBorder: "hover:border-green-200",
      hoverShadow: "hover:shadow-green-100",
    },
    {
      title: "घर जग्गा (Dalali)",
      description: "वरपरका घर तथा जग्गाहरू हेर्नुहोस् वा बेच्नुहोस्।",
      icon: Map,
      route: "/dalali",
      color: "bg-orange-100 text-orange-600",
      hoverBorder: "hover:border-orange-200",
      hoverShadow: "hover:shadow-orange-100",
    },
    {
      title: "थ्रीडी घर (3D Generation)",
      description: "AI को प्रयोग गरेर घरको थ्रीडी मोडल तयार पार्नुहोस्।",
      icon: Box,
      route: "/3d-home",
      color: "bg-purple-100 text-purple-600",
      hoverBorder: "hover:border-purple-200",
      hoverShadow: "hover:shadow-purple-100",
    },
  ];

  const handleFeatureClick = (route: string) => {
    navigate(route);
  };

  const handleKeyDown = (event: React.KeyboardEvent, route: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      navigate(route);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] py-16 px-4 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16 animate-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            के गर्न चाहनुहुन्छ?
          </h1>
          <p className="text-lg text-gray-600">
            कृपया तलका मध्ये एक सेवा छान्नुहोस्
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              onClick={() => handleFeatureClick(feature.route)}
              onKeyDown={(e) => handleKeyDown(e, feature.route)}
              className={`bg-white p-8 rounded-2xl shadow-sm border border-transparent hover:-translate-y-1 flex items-center gap-6 group cursor-pointer ${feature.hoverBorder} ${feature.hoverShadow} hover:shadow-lg animate-in zoom-in-95 duration-500 transition-all duration-300 ${ACCESSIBILITY_STYLES.focusRing}`}
              style={{ animationDelay: `${index * 100}ms` }}
              role="button"
              tabIndex={0}
              aria-label={`Navigate to ${feature.title}`}
            >
              <div
                className={`p-5 rounded-xl ${feature.color} group-hover:scale-110 transition-transform duration-300 shrink-0`}
                aria-hidden="true"
              >
                <feature.icon className="w-8 h-8" />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-700 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
              <div className="ml-2 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" aria-hidden="true">
                <ArrowRight className="w-6 h-6 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Choose;
