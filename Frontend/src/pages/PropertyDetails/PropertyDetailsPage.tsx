import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { memo, useMemo } from "react";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  Mail,
  Loader2,
  ImageIcon,
  AlertTriangle,
} from "lucide-react";
import { getPropertyById } from "../../services/apiService";
import ErrorHandler from "../../utils/errorHandler";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES,
  getInfoCardClasses 
} from "../../utils/cardStyles";

const PropertyDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: property,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["property", id],
    queryFn: () => getPropertyById(id!),
    enabled: !!id,
    // Enhanced caching for property details
    staleTime: 10 * 60 * 1000, // 10 minutes - property details don't change frequently
    gcTime: 30 * 60 * 1000, // 30 minutes - keep in cache longer
    retry: (failureCount, error) => {
      return ErrorHandler.shouldRetry(error, failureCount);
    },
    retryDelay: (attemptIndex) => ErrorHandler.getRetryDelay(attemptIndex),
  });

  const handleBack = () => {
    navigate(-1);
  };

  // Memoize formatted data to prevent unnecessary recalculations
  const formattedData = useMemo(() => {
    if (!property) return null;
    
    return {
      formattedPrice: property.price.toLocaleString(),
      formattedCoordinates: `${property.lat.toFixed(4)}, ${property.lng.toFixed(4)}`,
      formattedCreatedDate: property.createdAt ? new Date(property.createdAt).toLocaleDateString() : null,
      formattedUpdatedDate: property.updatedAt ? new Date(property.updatedAt).toLocaleDateString() : null,
      propertyTypeDisplay: property.type === "House" ? "घर (House)" : "जग्गा (Land)",
    };
  }, [property]);

  // Early return if no property or formatted data
  if (isLoading) {
    return (
      <div className={`${LAYOUT_STYLES.pageContainer} flex items-center justify-center`} role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" aria-hidden="true" />
          <p className="text-gray-600">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (error || !property || !formattedData) {
    const apiError = error ? ErrorHandler.handleApiError(error) : null;
    
    return (
      <div className={`${LAYOUT_STYLES.pageContainer} flex items-center justify-center`}>
        <div className="text-center">
          <div className={`${getInfoCardClasses()} max-w-md`}>
            <div className="text-red-500 mb-4">
              <AlertTriangle className="w-16 h-16 mx-auto" aria-hidden="true" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {apiError?.status === 404 ? "Property Not Found" : "Error Loading Property"}
            </h2>
            
            <p className="text-gray-600 mb-6">
              {apiError?.status === 404 
                ? "The property you're looking for doesn't exist or has been removed."
                : apiError?.message || "Failed to load property details."
              }
            </p>
            
            <div className="flex gap-3 justify-center">
              {ErrorHandler.isNetworkError(error) ? (
                <button
                  onClick={() => window.location.reload()}
                  className={BUTTON_STYLES.primary}
                  aria-label="Check internet connection and retry loading property"
                >
                  Check Connection & Retry
                </button>
              ) : (
                <button
                  onClick={handleBack}
                  className={BUTTON_STYLES.primary}
                  aria-label="Go back to previous page"
                >
                  Go Back
                </button>
              )}
              
              <button
                onClick={() => navigate("/dalali")}
                className={BUTTON_STYLES.secondary}
                aria-label="Browse all properties"
              >
                Browse Properties
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={LAYOUT_STYLES.pageContainer}>
      <div className={LAYOUT_STYLES.contentContainer}>
        {/* Breadcrumb navigation */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <button
            onClick={handleBack}
            className={BUTTON_STYLES.back}
            aria-label="Go back to property listings"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span>पछाडि जानुहोस्</span>
          </button>
        </nav>

        <main>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Property Image */}
          <div className="space-y-4">
            <PropertyImage image={property.image} title={property.title} />
          </div>

          {/* Property Details */}
          <div className="space-y-6">
            {/* Title and Price */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {property.title}
              </h1>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-3xl font-bold text-blue-600" aria-label={`Price: ${formattedData.formattedPrice} Rupees`}>
                  Rs. {formattedData.formattedPrice}
                </span>
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium" aria-label={`Property type: ${property.type}`}>
                  {formattedData.propertyTypeDisplay}
                </span>
              </div>
            </div>

            {/* Description */}
            {property.description && (
              <section className={getInfoCardClasses()} aria-labelledby="description-heading">
                <h2 id="description-heading" className={TYPOGRAPHY_STYLES.sectionHeading}>
                  Description
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  {property.description}
                </p>
              </section>
            )}

            {/* Features */}
            {property.features && property.features.length > 0 && (
              <PropertyFeatures features={property.features} />
            )}

            {/* Location */}
            <section className={getInfoCardClasses()} aria-labelledby="location-heading">
              <h2 id="location-heading" className={TYPOGRAPHY_STYLES.sectionHeading}>
                Location
              </h2>
              <div className="flex items-center gap-2 text-gray-700">
                <MapPin className="w-5 h-5 text-red-500" aria-hidden="true" />
                <span aria-label={`Property coordinates: Latitude ${property.lat.toFixed(4)}, Longitude ${property.lng.toFixed(4)}`}>
                  Coordinates: {formattedData.formattedCoordinates}
                </span>
              </div>
            </section>

            {/* Owner Information */}
            <OwnerInformation 
              ownerName={property.ownerName}
              ownerEmail={property.ownerEmail}
              contact={property.contact}
            />

            {/* Contact Action */}
            <section className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 rounded-2xl text-white shadow-sm border border-transparent hover:-translate-y-1 hover:shadow-lg animate-in zoom-in-95 duration-500 transition-all duration-300" aria-labelledby="contact-heading">
              <h2 id="contact-heading" className="text-lg font-semibold mb-3">Interested?</h2>
              <p className="mb-4 text-blue-100">
                Contact the owner directly to inquire about this property.
              </p>
              <a
                href={`tel:${property.contact}`}
                className="inline-flex items-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-600"
                aria-label={`Call owner at ${property.contact} to inquire about this property`}
              >
                <Phone className="w-5 h-5" aria-hidden="true" />
                Call {property.contact}
              </a>
            </section>
          </div>
        </div>

        {/* Additional Information */}
        {(formattedData.formattedCreatedDate || formattedData.formattedUpdatedDate) && (
          <section className={`mt-8 ${getInfoCardClasses()}`} aria-labelledby="property-info-heading">
            <h2 id="property-info-heading" className={TYPOGRAPHY_STYLES.sectionHeading}>
              Property Information
            </h2>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              {formattedData.formattedCreatedDate && (
                <div>
                  <dt className="font-medium">Listed on:</dt>
                  <dd>{formattedData.formattedCreatedDate}</dd>
                </div>
              )}
              {formattedData.formattedUpdatedDate && (
                <div>
                  <dt className="font-medium">Last updated:</dt>
                  <dd>{formattedData.formattedUpdatedDate}</dd>
                </div>
              )}
            </dl>
          </section>
        )}
        </main>
      </div>
    </div>
  );
};

// Memoized components to prevent unnecessary re-renders
const PropertyImage = memo(({ image, title }: { image?: string; title: string }) => (
  <div className="aspect-video bg-gray-200 rounded-xl overflow-hidden shadow-lg">
    {image ? (
      <img
        src={image}
        alt={`Property image for ${title}`}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    ) : (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="text-center text-gray-500">
          <ImageIcon className="w-16 h-16 mx-auto mb-2" aria-hidden="true" />
          <p>No image available</p>
        </div>
      </div>
    )}
  </div>
));

PropertyImage.displayName = 'PropertyImage';

const PropertyFeatures = memo(({ features }: { features: string[] }) => (
  <section className={getInfoCardClasses()} aria-labelledby="features-heading">
    <h2 id="features-heading" className={TYPOGRAPHY_STYLES.sectionHeading}>
      Features
    </h2>
    <ul className="flex flex-wrap gap-2" role="list" aria-label="Property features">
      {features.map((feature, index) => (
        <li
          key={index}
          className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
        >
          {feature.trim()}
        </li>
      ))}
    </ul>
  </section>
));

PropertyFeatures.displayName = 'PropertyFeatures';

const OwnerInformation = memo(({ ownerName, ownerEmail, contact }: { 
  ownerName: string; 
  ownerEmail?: string; 
  contact: string; 
}) => (
  <section className={getInfoCardClasses()} aria-labelledby="owner-heading">
    <h2 id="owner-heading" className={TYPOGRAPHY_STYLES.sectionHeading}>
      Owner Information
    </h2>
    <address className="space-y-3 not-italic">
      <div className="flex items-center gap-3">
        <User className="w-5 h-5 text-gray-500" aria-hidden="true" />
        <span className="text-gray-700">{ownerName}</span>
      </div>
      {ownerEmail && (
        <div className="flex items-center gap-3">
          <Mail className="w-5 h-5 text-gray-500" aria-hidden="true" />
          <a
            href={`mailto:${ownerEmail}`}
            className="text-blue-600 hover:text-blue-800 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
            aria-label={`Send email to ${ownerEmail}`}
          >
            {ownerEmail}
          </a>
        </div>
      )}
      <div className="flex items-center gap-3">
        <Phone className="w-5 h-5 text-gray-500" aria-hidden="true" />
        <a
          href={`tel:${contact}`}
          className="text-blue-600 hover:text-blue-800 transition-colors duration-300 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
          aria-label={`Call ${contact}`}
        >
          {contact}
        </a>
      </div>
    </address>
  </section>
));

OwnerInformation.displayName = 'OwnerInformation';

export default PropertyDetailsPage;