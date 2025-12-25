import { useState, useRef, useEffect } from "react";
import { Home, Menu, User, LogIn, X, LayoutGrid, LogOut, Building2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../services/apiService";
import { BUTTON_STYLES } from "../utils/cardStyles";

const Header = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("isLoggedIn") === "true"
  );

  // Listen for auth changes from other components (Profile, Login)
  useEffect(() => {
    const handleAuthChange = () => {
      setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
    };

    // Listen for custom event (same tab) and storage event (cross tab)
    window.addEventListener("auth-change", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);

    return () => {
      window.removeEventListener("auth-change", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  const handleLogout = async () => {
    await logoutUser();
    // Dispatch event to update state immediately
    window.dispatchEvent(new Event("auth-change"));
    setIsMenuOpen(false);
    navigate("/");
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="fixed top-4 inset-x-0 z-1000 flex justify-center px-4 pointer-events-none">
      <header className="w-full max-w-6xl pointer-events-auto" ref={menuRef}>
        <div className="bg-white/85 backdrop-blur-md shadow-lg border border-white/40 rounded-full px-6 h-16 flex items-center justify-between hover:shadow-xl hover:bg-white/95 transition-all duration-300">
          {/* Left: Brand */}
          <div className="flex items-center gap-3">
            <Link 
              to="/" 
              className="flex items-center cursor-pointer group focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-full"
              aria-label="Go to homepage"
            >
              <div className="bg-blue-600 p-1.5 rounded-full mr-2 group-hover:scale-110 transition-transform duration-300">
                <Home className="h-4 w-4 text-white" />
              </div>
              <div className="text-xl font-bold text-gray-800 tracking-tight">
                आउ घर बनाउ.
              </div>
            </Link>
          </div>

          {/* Right: Menu Icon */}
          <div className="relative">
            <button
              onClick={toggleMenu}
              className={`${BUTTON_STYLES.menu} ${
                isMenuOpen ? "bg-gray-100 text-blue-600" : ""
              }`}
              aria-expanded={isMenuOpen}
              aria-haspopup="true"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>

            {/* Dropdown Menu */}
            {isMenuOpen && (
              <div 
                className="absolute right-0 top-12 w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl py-2 border border-white/20 animate-in fade-in slide-in-from-top-2 overflow-hidden z-1001"
                role="menu"
                aria-label="Navigation menu"
              >
                <div className="px-4 py-2 border-b border-gray-100 mb-1">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Menu
                  </p>
                </div>

                <button
                  onClick={() => handleNavigation("/choose")}
                  className={BUTTON_STYLES.menuItem}
                  role="menuitem"
                >
                  <LayoutGrid className="h-4 w-4 mr-3 text-blue-500" aria-hidden="true" />
                  सेवाहरु (Services)
                </button>

                <button
                  onClick={() => handleNavigation("/")}
                  className={BUTTON_STYLES.menuItem}
                  role="menuitem"
                >
                  <Home className="h-4 w-4 mr-3 text-blue-500" aria-hidden="true" />
                  गृहपृष्ठ (Home)
                </button>

                <button
                  onClick={() => handleNavigation("/profile")}
                  className={BUTTON_STYLES.menuItem}
                  role="menuitem"
                >
                  <User className="h-4 w-4 mr-3 text-blue-500" aria-hidden="true" />
                  प्रोफाइल (Profile)
                </button>

                {isLoggedIn && (
                  <button
                    onClick={() => handleNavigation("/my-listings")}
                    className={BUTTON_STYLES.menuItem}
                    role="menuitem"
                  >
                    <Building2 className="h-4 w-4 mr-3 text-blue-500" aria-hidden="true" />
                    मेरा सम्पत्तिहरु (My Listings)
                  </button>
                )}

                <div className="border-t border-gray-100 my-2" role="separator"></div>

                {isLoggedIn ? (
                  <button
                    onClick={handleLogout}
                    className={BUTTON_STYLES.menuItemDanger}
                    role="menuitem"
                  >
                    <LogOut className="h-4 w-4 mr-3" aria-hidden="true" />
                    लग-आउट (Log Out)
                  </button>
                ) : (
                  <button
                    onClick={() => handleNavigation("/login")}
                    className={BUTTON_STYLES.menuItem}
                    role="menuitem"
                  >
                    <LogIn className="h-4 w-4 mr-3 text-green-500" aria-hidden="true" />
                    लग-इन / दर्ता (Login)
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
    </div>
  );
};

export default Header;
