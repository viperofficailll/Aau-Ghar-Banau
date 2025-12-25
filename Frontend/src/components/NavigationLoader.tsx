import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";

const NavigationLoader: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Show loading indicator when navigation starts
    setIsLoading(true);
    
    // Hide loading indicator after a short delay to allow page to render
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (!isLoading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-blue-600 h-1">
      <div className="h-full bg-blue-400 animate-pulse"></div>
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
      </div>
    </div>
  );
};

export default NavigationLoader;