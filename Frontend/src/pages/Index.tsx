import  { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calculator,
  PenTool,
  Search,
  Box,
  PlayCircle,
  Star,
  TrendingUp,
  Shield,
  Users,
} from "lucide-react";
import { ACCESSIBILITY_STYLES } from "../utils/cardStyles";

const Index = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  // Track mouse movement for parallax/tilt effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (heroRef.current) {
        const { left, top, width, height } =
          heroRef.current.getBoundingClientRect();
        // Calculate percentage position (-1 to 1)
        const x = (e.clientX - left - width / 2) / (width / 2);
        const y = (e.clientY - top - height / 2) / (height / 2);
        setMousePos({ x, y });
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Use mousePos for future parallax effects
  const parallaxStyle = {
    transform: `translate(${mousePos.x * 2}px, ${mousePos.y * 2}px)`,
  };

  return (
    <div className="flex flex-col min-h-screen font-sans text-slate-800 bg-white selection:bg-blue-100 overflow-x-hidden">
      {/* --- Hero Section: Blueish Theme --- */}
      <section
        ref={heroRef}
        className="relative pt-36 pb-32 lg:pt-48 lg:pb-48 overflow-hidden bg-blue-600"
      >
        {/* Background Gradient & Mesh */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900"></div>

        {/* Abstract Background Shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
          <div 
            className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white rounded-full blur-[120px]"
            style={parallaxStyle}
          ></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-400 rounded-full blur-[120px]"></div>
        </div>

        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        ></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col items-center text-center">
            {/* --- Centered Content: Value Prop --- */}
            <div className="max-w-4xl mx-auto relative z-20 flex flex-col items-center">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-blue-50 text-sm font-bold mb-8 backdrop-blur-md animate-enter opacity-0"
                style={{ animationDelay: "0ms" }}
              >
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="tracking-wide">विश्वासिलो निर्माण साथी</span>
              </div>

              <h1
                className="text-5xl md:text-7xl font-black text-white leading-[1.1] mb-6 tracking-tight drop-shadow-sm animate-enter opacity-0"
                style={{ animationDelay: "100ms" }}
              >
                तपाईंको कल्पना,
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-cyan-200">
                  हाम्रो चित्रण
                </span>
              </h1>

              <p
                className="text-lg md:text-xl text-blue-100 mb-10 leading-relaxed max-w-2xl mx-auto font-medium animate-enter opacity-0"
                style={{ animationDelay: "200ms" }}
              >
                लागत अनुमान, नक्सा डिजाइन, र थ्रीडी मोडलिङ - आधुनिक प्रविधि र
                नेपाली निर्माण शैलीको सही मिलन।
              </p>

              <div
                className="flex flex-col sm:flex-row gap-4 justify-center w-full animate-enter opacity-0"
                style={{ animationDelay: "300ms" }}
              >
                <Link
                  to="/choose"
                  className={`group relative inline-flex justify-center items-center px-8 py-4 text-lg font-bold rounded-2xl text-blue-900 bg-white overflow-hidden hover:bg-blue-50 hover:shadow-xl hover:shadow-blue-900/20 hover:-translate-y-1 transition-all duration-300 ${ACCESSIBILITY_STYLES.focusRing}`}
                >
                  सेवा सुरु गर्नुहोस्{" "}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                </Link>

                <button 
                  className={`inline-flex justify-center items-center px-8 py-4 text-lg font-bold rounded-2xl text-white bg-white/10 border border-white/20 hover:bg-white/20 backdrop-blur-sm transition-all duration-300 ${ACCESSIBILITY_STYLES.focusRing}`}
                  aria-label="Watch demo video"
                >
                  <PlayCircle className="mr-2 h-5 w-5" />
                  डेमो भिडियो
                </button>
              </div>

              <div
                className="mt-12 pt-8 border-t border-white/10 flex items-center justify-center gap-6 text-sm text-blue-100 font-medium animate-enter opacity-0"
                style={{ animationDelay: "500ms" }}
              >
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-white/20 border-2 border-blue-600 flex items-center justify-center text-xs text-white"
                    >
                      <Users className="w-4 h-4" />
                    </div>
                  ))}
                </div>
                <div>
                  <span className="font-bold text-white text-lg">१०,०००+</span>
                  <span className="block text-xs text-blue-200">
                    प्रयोगकर्ताहरु
                  </span>
                </div>
                <div className="h-8 w-px bg-white/20 mx-2"></div>
                <div>
                  <span className="font-bold text-white text-lg">४.९</span>
                  <div className="flex text-yellow-400 text-xs">
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Stats Strip (Overlapping) --- */}
      <div className="relative z-30 -mt-12 px-4">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 p-8 flex flex-wrap justify-around gap-8">
          {[
            { icon: TrendingUp, label: "डिजाइनहरू", value: "५००+" },
            { icon: Shield, label: "लागत यथार्थता", value: "९८%" },
            { icon: Star, label: "प्रयोगकर्ता रेटिङ", value: "४.९/५" },
          ].map((stat, i) => (
            <div key={i} className="flex items-center gap-4 group">
              <div className="p-3 rounded-xl bg-blue-50 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                <stat.icon className="w-6 h-6 text-blue-500 group-hover:text-white transition-colors duration-300" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 leading-none mb-1">
                  {stat.value}
                </div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --- Features Section (Bento Grid) --- */}
      <section className="py-24 bg-[#FAFAFA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              तपाईंको लागि हाम्रा सेवाहरु
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              एउटै एपबाट घर निर्माणका सम्पूर्ण आवश्यकता पूरा गर्नुहोस्। कुनै
              झन्झट छैन, कुनै लुकेको शुल्क छैन।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Large Card Left */}
            <Link
              to="/choose"
              className={`md:col-span-2 group relative bg-white rounded-[2rem] p-10 shadow-sm border border-slate-200 overflow-hidden hover:shadow-xl hover:border-blue-300 transition-all duration-500 hover:-translate-y-1 ${ACCESSIBILITY_STYLES.focusRing}`}
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -mr-16 -mt-16 transition-transform duration-700 group-hover:scale-150"></div>

              <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="mb-8">
                  <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 text-white shadow-lg shadow-blue-600/30 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                    <Calculator className="w-7 h-7" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-4">
                    सटीक लागत अनुमान
                  </h3>
                  <p className="text-slate-600 text-lg max-w-md">
                    बजारको हालको मूल्य र तपाईंको जग्गाको आधारमा निर्माण खर्चको
                    विस्तृत विवरण सेकेन्डमै प्राप्त गर्नुहोस्।
                  </p>
                </div>
                <div className="flex items-center text-blue-600 font-bold group-hover:translate-x-2 transition-transform duration-300">
                  प्रयोग गर्नुहोस् <ArrowRight className="ml-2 w-5 h-5" />
                </div>
              </div>
            </Link>

            {/* Tall Card Right */}
            <Link
              to="/choose"
              className={`md:row-span-2 group relative bg-slate-900 rounded-[2rem] p-10 shadow-xl shadow-slate-900/20 overflow-hidden hover:-translate-y-1 transition-all duration-500 ${ACCESSIBILITY_STYLES.focusRing}`}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-900"></div>
              <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>

              <div className="relative z-10 h-full flex flex-col">
                <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 text-white border border-white/10 group-hover:scale-110 transition-transform duration-300">
                  <Box className="w-7 h-7" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-4">
                  AI थ्रीडी मोडल
                </h3>
                <p className="text-slate-400 mb-8 leading-relaxed">
                  तपाईंको सोच अनुसारको घरको थ्रीडी मोडल तुरुन्तै हेर्नुहोस्। ३६०
                  डिग्री भ्यू र विभिन्न डिजाइन विकल्पहरु।
                </p>

                <div className="mt-auto relative h-48 w-full bg-slate-800/50 rounded-2xl border border-white/5 overflow-hidden group-hover:border-blue-500/30 transition-colors duration-300">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Box className="w-20 h-20 text-slate-700 animate-float" />
                  </div>
                  {/* Scanning Line Animation */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-[scan_3s_ease-in-out_infinite]"></div>
                </div>
              </div>
            </Link>

            {/* Small Card 1 */}
            <Link
              to="/choose"
              className={`group bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 hover:shadow-xl hover:border-purple-300 transition-all duration-500 hover:-translate-y-1 ${ACCESSIBILITY_STYLES.focusRing}`}
            >
              <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 text-purple-600 group-hover:scale-110 transition-transform duration-300">
                <PenTool className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                AI ब्लुप्रिन्ट
              </h3>
              <p className="text-slate-500 text-sm">
                तपाईंको जग्गाको साइज अनुसार घरको नक्सा।
              </p>
            </Link>

            {/* Small Card 2 */}
            <Link
              to="/choose"
              className={`group bg-white rounded-[2rem] p-8 shadow-sm border border-slate-200 hover:shadow-xl hover:border-orange-300 transition-all duration-500 hover:-translate-y-1 ${ACCESSIBILITY_STYLES.focusRing}`}
            >
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center mb-6 text-orange-600 group-hover:scale-110 transition-transform duration-300">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                घर जग्गा खोज
              </h3>
              <p className="text-slate-500 text-sm">
                नेपालभरिका घर जग्गा किन्न वा बेच्न।
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* --- How it works (Steps) --- */}
      <section className="py-24 bg-white border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-bold tracking-wider text-sm uppercase">
              प्रक्रिया
            </span>
            <h2 className="text-4xl font-bold text-slate-900 mt-2">
              कसरी काम गर्छ?
            </h2>
          </div>

          <div className="relative">
            {/* Connecting Line */}
            <div className="absolute top-12 left-0 w-full h-1 bg-slate-50 hidden md:block"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                {
                  step: "१",
                  title: "सेवा छान्नुहोस्",
                  desc: "तपाईंलाई चाहिएको सेवा (लागत, नक्सा, वा थ्रीडी) रोज्नुहोस्।",
                },
                {
                  step: "२",
                  title: "विवरण भर्नुहोस्",
                  desc: "जग्गाको नाप र आफ्नो बजेटको जानकारी दिनुहोस्।",
                },
                {
                  step: "३",
                  title: "नतिजा पाउनुहोस्",
                  desc: "AI ले तुरुन्तै विस्तृत रिपोर्ट र डिजाइन तयार गर्छ।",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="relative flex flex-col items-center text-center group"
                >
                  <div className="w-24 h-24 bg-white border-[6px] border-slate-50 rounded-full flex items-center justify-center text-2xl font-black text-slate-300 mb-6 relative z-10 group-hover:border-blue-500 group-hover:text-blue-600 transition-all duration-500 shadow-sm group-hover:shadow-lg group-hover:shadow-blue-200 group-hover:-translate-y-2">
                    {item.step}
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 mb-3">
                    {item.title}
                  </h4>
                  <p className="text-slate-500 leading-relaxed max-w-xs">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --- CTA Section --- */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto bg-slate-900 rounded-[3rem] p-12 md:p-24 text-center text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
          {/* Decoration */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] -mr-20 -mt-20 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[80px] -ml-20 -mb-20 pointer-events-none"></div>

          <h2 className="text-4xl md:text-6xl font-bold mb-6 relative z-10 tracking-tight">
            घर बनाउन सुरु गरौँ
          </h2>
          <p className="text-slate-300 text-xl mb-10 max-w-2xl mx-auto relative z-10 leading-relaxed">
            आजै एप चलाएर हेर्नुहोस्, र आफ्नो सपनाको घरलाई यथार्थमा बदल्नुहोस्।
          </p>

          <Link
            to="/choose"
            className={`inline-flex items-center bg-blue-600 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-blue-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-900/50 relative z-10 transition-all duration-300 ${ACCESSIBILITY_STYLES.focusRing}`}
          >
            अहिले सुरु गर्नुहोस् <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </section>

      <style>{`
        /* Explicit Keyframes for Entrance Animations */
        @keyframes fadeInUp {
            0% {
                opacity: 0;
                transform: translateY(30px);
            }
            100% {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .animate-enter {
            animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        /* Existing Animations */
        @keyframes scan {
            0% { transform: translateY(0); opacity: 0.5; }
            50% { transform: translateY(190px); opacity: 1; }
            100% { transform: translateY(0); opacity: 0.5; }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
};

export default Index;
