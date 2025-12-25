import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
  ZoomControl,
} from "react-leaflet";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  X,
  MapPin,
  Crosshair,
  Loader2,
  Upload,
  Image as ImageIcon,
  Phone,
  Eye,
  AlertTriangle,
} from "lucide-react";
import L from "leaflet";
import { toast } from "react-toastify";
import { getProperties, addProperty } from "../../services/apiService";
import ErrorHandler from "../../utils/errorHandler";

// Component to handle clicks
const MapEvents = ({
  onRightClick,
  onLeftClick,
}: {
  onRightClick: (lat: number, lng: number) => void;
  onLeftClick: () => void;
}) => {
  useMapEvents({
    contextmenu(e) {
      onRightClick(e.latlng.lat, e.latlng.lng);
    },
    click() {
      onLeftClick();
    },
  });
  return null;
};

// Fix for map rendering issues on resize/load
const MapResizer = () => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 100);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
};

// Component to handle smooth flying to coordinates
const FlyToController = ({
  target,
}: {
  target: { lat: number; lng: number; zoom?: number } | null;
}) => {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.setView([target.lat, target.lng], target.zoom || 16, {
        animate: true,
        duration: 1.0,
      });
    }
  }, [target, map]);
  return null;
};

// Component to handle user location
const LocationController = ({
  triggerLocation,
  onLocationComplete,
  onLocationFound,
}: {
  triggerLocation: number;
  onLocationComplete: () => void;
  onLocationFound: (lat: number, lng: number) => void;
}) => {
  const map = useMap();
  const [position, setPosition] = useState<L.LatLng | null>(null);
  const hasLocatedOnce = useRef(false);
  const markerRef = useRef<L.Marker>(null);

  const performLocate = useCallback(() => {
    map.locate({ setView: false, maxZoom: 16, enableHighAccuracy: true });
  }, [map]);

  useEffect(() => {
    if (!hasLocatedOnce.current) {
      performLocate();
      hasLocatedOnce.current = true;
    }
  }, [performLocate]);

  useEffect(() => {
    if (triggerLocation === 0) return;
    performLocate();
  }, [triggerLocation, performLocate]);

  useEffect(() => {
    const handleLocationFound = (e: L.LocationEvent) => {
      setPosition(e.latlng);
      map.setView(e.latlng, 16, {
        animate: true,
        duration: 1.0,
      });

      onLocationFound(e.latlng.lat, e.latlng.lng);
      onLocationComplete();
    };

    const handleLocationError = () => {
      onLocationComplete();
    };

    map.on("locationfound", handleLocationFound);
    map.on("locationerror", handleLocationError);

    return () => {
      map.off("locationfound", handleLocationFound);
      map.off("locationerror", handleLocationError);
    };
  }, [
    map,
    onLocationComplete,
    triggerLocation,
    onLocationFound,
    performLocate,
  ]);

  useEffect(() => {
    if (position && markerRef.current) {
      const timer = setTimeout(() => {
        markerRef.current?.openPopup();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [position]);

  return position === null ? null : (
    <Marker position={position} ref={markerRef}>
      <Popup autoPan={false}>तपाईं यहाँ हुनुहुन्छ (You are here)</Popup>
    </Marker>
  );
};

const Dalali = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMarkerPos, setNewMarkerPos] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const hasToken = () => Boolean(localStorage.getItem("token"));
  type PropertyFormInput = {
    title: string;
    description?: string;
    price: number;
    type: "Land" | "House";
    features?: string;
    contact: string;
    ownerName: string;
    image: FileList;
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PropertyFormInput>();
  const [searchQuery, setSearchQuery] = useState("");
  const [triggerLoc, setTriggerLoc] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [flyToTarget, setFlyToTarget] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
  } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const nepalBounds: L.LatLngBoundsExpression = [
    [25.0, 78.0],
    [32.0, 90.0],
  ];

  useEffect(() => {
    try {
      // @ts-expect-error: Leaflet exposes this on the prototype at runtime
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
        iconUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
        shadowUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      });
    } catch (e) {
      console.error("Leaflet icon fix failed", e);
    }
  }, []);

  const { data: staticProperties, isLoading: isLoadingProperties, error: propertiesError } = useQuery({
    queryKey: ["properties"],
    queryFn: getProperties,
    retry: (failureCount, error) => {
      return ErrorHandler.shouldRetry(error, failureCount);
    },
    retryDelay: (attemptIndex) => ErrorHandler.getRetryDelay(attemptIndex),
  });

  const addPropertyMutation = useMutation({
    mutationFn: addProperty,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      setIsModalOpen(false);
      reset();
      setPreviewImage(null);
      toast.success("Property added successfully!");
    },
    onError: (error: any) => {
      const apiError = ErrorHandler.handleApiError(error);
      toast.error(apiError.message);
      
      // Handle authentication errors
      if (ErrorHandler.isAuthError(error)) {
        ErrorHandler.handleAuthError(error);
      }
    },
  });

  const isSubmitting = addPropertyMutation.isPending;

  const ensureAuthenticated = () => {
    if (!hasToken()) {
      toast.info("Please log in to add a property.");
      navigate("/login");
      return false;
    }
    return true;
  };

  const handleMapRightClick = (lat: number, lng: number) => {
    if (!ensureAuthenticated()) return;
    setNewMarkerPos({ lat, lng });
    setIsModalOpen(true);
  };

  const handleMapLeftClick = () => {
    if (isModalOpen) {
      setIsModalOpen(false);
    }
  };

  const handleLocateMe = () => {
    setIsLocating(true);
    setTriggerLoc(Date.now());
  };

  const handleUserLocationFound = useCallback((lat: number, lng: number) => {
    setFlyToTarget({ lat, lng, zoom: 16 });
  }, []);

  const allProperties = staticProperties || [];

  // Show loading overlay when properties are loading
  if (isLoadingProperties) {
    return (
      <div className="h-dvh w-full relative overflow-hidden">
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-50">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">Loading properties...</p>
            <p className="text-gray-500 text-sm">सम्पत्तिहरू लोड गर्दै...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if properties failed to load
  if (propertiesError) {
    const apiError = ErrorHandler.handleApiError(propertiesError);
    
    return (
      <div className="h-dvh w-full relative overflow-hidden">
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
              <div className="text-red-500 mb-4">
                <AlertTriangle className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Failed to Load Properties
              </h3>
              <p className="text-gray-600 mb-4">
                {apiError.message}
              </p>
              <p className="text-gray-500 text-sm mb-6">
                सम्पत्तिहरू लोड गर्न सकिएन।
              </p>
              
              <div className="flex gap-3 justify-center">
                {ErrorHandler.isNetworkError(propertiesError) ? (
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Check Connection & Retry
                  </button>
                ) : (
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Retry / पुनः प्रयास
                  </button>
                )}
                
                <Link
                  to="/choose"
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Go Back
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);

    try {
      const foundProp = allProperties.find((p) =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
      if (foundProp) {
        setFlyToTarget({ lat: foundProp.lat, lng: foundProp.lng, zoom: 18 });
        setIsSearching(false);
        return;
      }

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&countrycodes=np`
      );
      
      if (!response.ok) {
        throw new Error(`Search service error: ${response.status}`);
      }
      
      const data = await response.json();

      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setFlyToTarget({
          lat: parseFloat(lat),
          lng: parseFloat(lon),
          zoom: 14,
        });
      } else {
        toast.info("स्थान भेटिएन (Location not found)");
      }
    } catch (error) {
      console.error("Search error:", error);
      
      if (error instanceof Error) {
        if (error.message.includes("Failed to fetch")) {
          toast.error("Network error. Please check your connection and try again.");
        } else {
          toast.error("Search failed. Please try again.");
        }
      } else {
        toast.error("Search failed. Please try again.");
      }
    } finally {
      setIsSearching(false);
    }
  };

  const onSubmit = (data: PropertyFormInput) => {
    if (!ensureAuthenticated()) return;
    if (newMarkerPos) {
      // Create FormData to send file and text data securely to backend
      const formData = new FormData();

      // Append text fields
      formData.append("title", data.title);
      formData.append("description", data.description || "");
      formData.append("price", data.price.toString());
      formData.append("type", data.type);
      formData.append("lat", newMarkerPos.lat.toString());
      formData.append("lng", newMarkerPos.lng.toString());
      formData.append("features", data.features || "");
      formData.append("contact", data.contact);
      formData.append("ownerName", data.ownerName);

      // Append Image File
      if (data.image && data.image.length > 0) {
        formData.append("image", data.image[0]);
      }

      // Pass FormData to mutation
      addPropertyMutation.mutate(formData);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPreviewImage(URL.createObjectURL(e.target.files[0]));
    }
  };

  return (
    <div className="h-dvh w-full relative overflow-hidden">
      <div className="h-full w-full group">
        <div className="absolute top-4 left-4 right-4 z-1000 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pointer-events-none">
          <div className="w-full sm:max-w-md pointer-events-auto">
            <div className="relative shadow-lg rounded-full group-search transition-all hover:shadow-xl">
              <input
                type="text"
                placeholder="ठाउँ वा घर खोज्नुहोस्... (Search Location/Property)"
                className="w-full pl-11 pr-12 py-3 rounded-full bg-white/95 backdrop-blur-md border border-white/20 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none text-gray-800 placeholder-gray-500 transition-all shadow-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <Search className="absolute left-4 top-3.5 text-gray-500 w-5 h-5" />
              {isSearching ? (
                <div className="absolute right-4 top-3.5">
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                </div>
              ) : (
                <button
                  onClick={handleSearch}
                  className="absolute right-2 top-2 p-1.5 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-full transition-colors"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 pointer-events-auto ml-auto sm:ml-0">
            <button
              onClick={handleLocateMe}
              disabled={isLocating}
              className="p-3 rounded-full bg-white/95 backdrop-blur-md text-blue-600 hover:bg-white shadow-lg border border-white/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-70"
              title="मेरो लोकेसन (My Location)"
            >
              {isLocating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Crosshair className="w-5 h-5" />
              )}
            </button>

            <Link
              to="/choose"
              className="p-3 rounded-full bg-white/95 backdrop-blur-md text-gray-600 hover:text-red-600 hover:bg-white shadow-lg border border-white/20 transition-all hover:scale-105 active:scale-95"
              title="पछाडि जानुहोस् (Back)"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </div>
        </div>

        <div className="h-full w-full relative z-0">
          <MapContainer
            center={[28.1946, 83.9737]}
            zoom={16}
            style={{ height: "100%", width: "100%" }}
            maxBounds={nepalBounds}
            minZoom={7}
            zoomControl={false}
          >
            <MapResizer />
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <ZoomControl position="bottomright" />

            <FlyToController target={flyToTarget} />

            <LocationController
              triggerLocation={triggerLoc}
              onLocationComplete={() => setIsLocating(false)}
              onLocationFound={handleUserLocationFound}
            />

            <MapEvents
              onRightClick={handleMapRightClick}
              onLeftClick={handleMapLeftClick}
            />

            {allProperties.map((prop) => (
              <Marker
                key={prop.id}
                position={[prop.lat, prop.lng]}
                eventHandlers={{
                  click: (e) => {
                    setFlyToTarget({ lat: prop.lat, lng: prop.lng, zoom: 17 });
                    setTimeout(() => e.target.openPopup(), 300);
                  },
                }}
              >
                <Popup
                  autoPan={true}
                  autoPanPadding={[50, 80]}
                  offset={[0, -20]}
                >
                  <div className="w-64 p-1">
                    {prop.image && (
                      <div className="w-full h-32 mb-3 rounded-lg overflow-hidden bg-gray-100 relative">
                        <img
                          src={prop.image}
                          alt={prop.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <h3 className="font-bold text-lg text-gray-900 leading-tight mb-1">
                      {prop.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {prop.description}
                    </p>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-blue-600">
                        Rs. {prop.price.toLocaleString()}
                      </span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-700 font-medium">
                        {prop.type === "House" ? "घर" : "जग्गा"}
                      </span>
                    </div>
                    <div className="text-sm text-gray-700 flex items-center gap-2 bg-blue-50 p-2 rounded-md mb-3">
                      <Phone className="w-3 h-3 text-blue-600" />
                      <a
                        href={`tel:${prop.contact}`}
                        className="text-blue-600 font-medium"
                      >
                        {prop.contact}
                      </a>
                    </div>
                    <button
                      onClick={() => navigate(`/property/${prop.id}`)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          <div className="absolute bottom-8 left-4 z-500 bg-white/80 backdrop-blur px-3 py-1.5 rounded-lg shadow-md border border-white/20 text-xs text-gray-700 font-medium pointer-events-none select-none">
            नयाँ थप्न नक्सामा राइट क्लिक (Right Click) गर्नुहोस्
          </div>
        </div>

        {isModalOpen && (
          <div className="absolute inset-0 bg-black bg-opacity-50 z-1500 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200 border border-gray-100">
              <div className="flex justify-between items-center mb-4 border-b pb-2">
                <h3 className="text-xl font-bold text-gray-900">
                  नयाँ सम्पत्ति थप्नुहोस्
                </h3>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    reset();
                    setPreviewImage(null);
                  }}
                >
                  <X className="w-6 h-6 text-gray-500 hover:text-red-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="relative group">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    तस्बिर (Image) <span className="text-red-500">*</span>
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                      previewImage
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      {...register("image", {
                        required: "तस्बिर आवश्यक छ (Image is required)",
                      })}
                      onChange={(e) => {
                        register("image").onChange(e);
                        handleImageChange(e);
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    {previewImage ? (
                      <div className="relative h-40 w-full rounded overflow-hidden">
                        <img
                          src={previewImage}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-white font-medium flex items-center">
                            <Upload className="w-4 h-4 mr-2" /> परिवर्तन
                            गर्नुहोस्
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-8 flex flex-col items-center text-gray-500">
                        <ImageIcon className="w-8 h-8 mb-2 text-gray-400" />
                        <span className="text-sm">
                          तस्बिर छान्नुहोस् (Click to upload)
                        </span>
                      </div>
                    )}
                  </div>
                  {errors.image && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.image.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    शीर्षक (Title)
                  </label>
                  <input
                    {...register("title", { required: "शीर्षक आवश्यक छ" })}
                    className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="House for sale in..."
                  />
                  {errors.title && (
                    <p className="text-red-500 text-xs">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      प्रकार (Type)
                    </label>
                    <select
                      {...register("type")}
                      className="w-full border border-gray-300 p-2 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    >
                      <option value="House" className="text-gray-900">
                        घर
                      </option>
                      <option value="Land" className="text-gray-900">
                        जग्गा
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      मूल्य (Price)
                    </label>
                    <input
                      type="number"
                      {...register("price", { required: "मूल्य आवश्यक छ" })}
                      className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    विवरण (Description)
                  </label>
                  <textarea
                    {...register("description")}
                    className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    rows={3}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    विशेषताहरु (Features)
                  </label>
                  <input
                    {...register("features")}
                    className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Water, Parking, Garden"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    मालिकको नाम (Owner Name){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("ownerName", {
                      required: "मालिकको नाम आवश्यक छ",
                    })}
                    className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Owner full name"
                  />
                  {errors.ownerName && (
                    <p className="text-red-500 text-xs">
                      {errors.ownerName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    सम्पर्क (Contact) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      {...register("contact", {
                        required: "सम्पर्क नम्बर आवश्यक छ",
                      })}
                      className="w-full border border-gray-300 p-2 pl-9 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      placeholder="98xxxxxxxx"
                    />
                    <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  </div>
                  {errors.contact && (
                    <p className="text-red-500 text-xs">
                      {errors.contact.message}
                    </p>
                  )}
                </div>

                <div className="text-sm text-gray-500 flex items-center bg-gray-50 p-2 rounded-lg">
                  <MapPin className="w-4 h-4 mr-1 text-blue-500" />
                  Location: {newMarkerPos?.lat.toFixed(4)},{" "}
                  {newMarkerPos?.lng.toFixed(4)}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span>पेश गर्दै...</span>
                    </>
                  ) : (
                    "पेश गर्नुहोस् (Submit)"
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dalali;
