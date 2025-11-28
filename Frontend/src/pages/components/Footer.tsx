import React from "react";
import { Link } from "react-router-dom";
import { Home, Facebook, Twitter, Instagram } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-white pt-12 md:pt-20 pb-8 md:pb-10 border-t border-slate-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-12 md:mb-16">
          {/* Brand Section: Spans full width on mobile (col-span-2), spans 2 cols on desktop */}
          <div className="col-span-2 md:col-span-2 pr-0 md:pr-8">
            <div className="flex items-center gap-2 mb-4 md:mb-6">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-600/20">
                <Home className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold text-slate-800">
                आउ घर बनाउ
              </span>
            </div>
            <p className="text-slate-500 text-sm md:text-base max-w-sm leading-relaxed mb-4 md:mb-0">
              नेपालको निर्माण क्षेत्रलाई डिजिटल र पारदर्शी बनाउने हाम्रो अभियान।
              सस्तो, भरपर्दो र आधुनिक निर्माण साथी।
            </p>
          </div>

          {/* Services Section */}
          <div className="col-span-1">
            <h4 className="font-bold text-slate-900 mb-4 md:mb-6 text-sm md:text-base uppercase tracking-wider">
              सेवाहरु
            </h4>
            <ul className="space-y-3 md:space-y-4 text-slate-500 text-sm md:text-base">
              <li>
                <Link
                  to="/cost-estimation"
                  className="hover:text-blue-600 transition-colors hover:pl-2 duration-200 block"
                >
                  लागत अनुमान
                </Link>
              </li>
              <li>
                <Link
                  to="/blueprint"
                  className="hover:text-blue-600 transition-colors hover:pl-2 duration-200 block"
                >
                  नक्सा डिजाइन
                </Link>
              </li>
              <li>
                <Link
                  to="/3d-home"
                  className="hover:text-blue-600 transition-colors hover:pl-2 duration-200 block"
                >
                  थ्रीडी मोडल
                </Link>
              </li>
              <li>
                <Link
                  to="/dalali"
                  className="hover:text-blue-600 transition-colors hover:pl-2 duration-200 block"
                >
                  घर जग्गा
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Section */}
          <div className="col-span-1">
            <h4 className="font-bold text-slate-900 mb-4 md:mb-6 text-sm md:text-base uppercase tracking-wider">
              सम्पर्क
            </h4>
            <ul className="space-y-3 md:space-y-4 text-slate-500 text-sm md:text-base">
              <li className="break-words">info@aaugharbanau.com</li>
              <li>+977 9800000000</li>
              <li>काठमाण्डौ, नेपाल</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <p className="text-slate-400 text-sm">
            © {new Date().getFullYear()} Aau Ghar Banau. All rights reserved.
          </p>
          <div className="flex gap-6 text-slate-400">
            <a
              href="#"
              className="hover:text-blue-600 transition-colors flex items-center justify-center p-2 rounded-full hover:bg-blue-50"
            >
              <Facebook className="w-5 h-5" />
            </a>
            <a
              href="#"
              className="hover:text-blue-600 transition-colors flex items-center justify-center p-2 rounded-full hover:bg-blue-50"
            >
              <Twitter className="w-5 h-5" />
            </a>
            <a
              href="#"
              className="hover:text-blue-600 transition-colors flex items-center justify-center p-2 rounded-full hover:bg-blue-50"
            >
              <Instagram className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
