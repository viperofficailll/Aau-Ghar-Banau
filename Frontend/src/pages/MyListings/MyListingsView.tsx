import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { Home, Plus, Eye, Loader2, Edit, Trash2, X, ArrowLeft } from "lucide-react";
import { toast } from "react-toastify";
import { getProperties, updateProperty, deleteProperty } from "../../services/apiService";
import PropertyEditModal from "../../components/PropertyEditModal";
import ErrorHandler from "../../utils/errorHandler";
import { 
  LAYOUT_STYLES, 
  TYPOGRAPHY_STYLES, 
  BUTTON_STYLES, 
  ANIMATION_STYLES,
  getCardClasses,
  getInfoCardClasses 
} from "../../utils/cardStyles";
import type { Property } from "../../types";

const MyListingsView = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [deletingPropertyId, setDeletingPropertyId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Check authentication
  const isAuthenticated = () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    return Boolean(token && user);
  };

  const getCurrentUserId = () => {
    const user = localStorage.getItem("user");
    if (user) {
      try {
        const parsedUser = JSON.parse(user);
        return parsedUser._id;
      } catch {
        return null;
      }
    }
    return null;
  };

  // Authentication guard - redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/login");
    }
  }, [navigate]);

  const { data: allProperties, isLoading, error } = useQuery({
    queryKey: ["properties"],
    queryFn: getProperties,
    enabled: isAuthenticated(), // Only fetch if authenticated
    // Enhanced caching for properties list
    staleTime: 2 * 60 * 1000, // 2 minutes - properties list changes more frequently
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      return ErrorHandler.shouldRetry(error, failureCount);
    },
    retryDelay: (attemptIndex) => ErrorHandler.getRetryDelay(attemptIndex),
  });

  // Property update mutation
  const updatePropertyMutation = useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      updateProperty(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      setEditingProperty(null);
      toast.success("Property updated successfully!");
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

  // Property delete mutation
  const deletePropertyMutation = useMutation({
    mutationFn: (id: string) => deleteProperty(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      setDeletingPropertyId(null);
      setShowDeleteConfirm(false);
      toast.success("Property deleted successfully!");
    },
    onError: (error: any) => {
      const apiError = ErrorHandler.handleApiError(error);
      toast.error(apiError.message);
      
      // Handle authentication errors
      if (ErrorHandler.isAuthError(error)) {
        ErrorHandler.handleAuthError(error);
      }
      
      // Keep the delete confirmation dialog open on error
      // so user can retry if needed
    },
  });

  // Filter properties by current user - memoized to prevent unnecessary recalculations
  const currentUserId = getCurrentUserId();
  const userProperties = useMemo(() => {
    return allProperties?.filter(
      (property: Property) => property.createdBy === currentUserId
    ) || [];
  }, [allProperties, currentUserId]);

  // Memoized event handlers to prevent unnecessary re-renders
  const handleEditProperty = useCallback((property: Property) => {
    setEditingProperty(property);
  }, []);

  const handleDeleteProperty = useCallback((propertyId: string) => {
    setDeletingPropertyId(propertyId);
    setShowDeleteConfirm(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (deletingPropertyId) {
      deletePropertyMutation.mutate(deletingPropertyId);
    }
  }, [deletingPropertyId, deletePropertyMutation]);

  const handleCancelDelete = useCallback(() => {
    setDeletingPropertyId(null);
    setShowDeleteConfirm(false);
  }, []);

  const handleSaveProperty = useCallback((updatedProperty: Partial<Property>, imageFile?: File) => {
    if (!editingProperty) return;

    // Create FormData to send file and text data securely to backend
    const formData = new FormData();

    // Append text fields
    formData.append("title", updatedProperty.title || "");
    formData.append("description", updatedProperty.description || "");
    formData.append("price", updatedProperty.price?.toString() || "0");
    formData.append("type", updatedProperty.type || "House");
    formData.append("lat", editingProperty.lat.toString());
    formData.append("lng", editingProperty.lng.toString());
    formData.append("features", updatedProperty.features?.join(", ") || "");
    formData.append("contact", updatedProperty.contact || "");
    formData.append("ownerName", updatedProperty.ownerName || "");

    // Append Image File if provided
    if (imageFile) {
      formData.append("image", imageFile);
    }

    // Execute the mutation
    updatePropertyMutation.mutate({ id: editingProperty.id, formData });
  }, [editingProperty, updatePropertyMutation]);

  const handleCloseEditModal = useCallback(() => {
    setEditingProperty(null);
  }, []);

  if (!isAuthenticated()) {
    return null; // Will redirect to login
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" role="status" aria-live="polite">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" aria-hidden="true" />
          <p className="text-gray-600">Loading your properties...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const apiError = ErrorHandler.handleApiError(error);
    
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-md">
            <div className="text-red-500 mb-4">
              <X className="w-16 h-16 mx-auto" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Error Loading Properties
            </h3>
            <p className="text-gray-600 mb-4">
              {apiError.message}
            </p>
            
            {/* Show different actions based on error type */}
            <div className="flex gap-3 justify-center">
              {ErrorHandler.isNetworkError(error) ? (
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300"
                >
                  Check Connection & Retry
                </button>
              ) : ErrorHandler.isAuthError(error) ? (
                <Link
                  to="/login"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300"
                >
                  Login Again
                </Link>
              ) : (
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300"
                >
                  Retry
                </button>
              )}
              
              <Link
                to="/dalali"
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-300"
              >
                Back to Properties
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={LAYOUT_STYLES.pageContainer}>
      {/* Main Content */}
      <main className={LAYOUT_STYLES.contentContainer}>
        {/* Back Navigation */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <Link
            to="/choose"
            className={BUTTON_STYLES.back}
            aria-label="Go back to main feature selection"
          >
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            पछाडि जानुहोस्
          </Link>
        </nav>

        <div className={`text-center ${LAYOUT_STYLES.sectionSpacing} animate-in slide-in-from-bottom-4 duration-700`}>
          <h1 className={TYPOGRAPHY_STYLES.pageTitle}>
            मेरा सम्पत्तिहरु (My Listings)
          </h1>
          <p className={TYPOGRAPHY_STYLES.pageSubtitle}>
            तपाईंका सूचीबद्ध सम्पत्तिहरू व्यवस्थापन गर्नुहोस्
          </p>
        </div>

        {userProperties.length === 0 ? (
          // Empty State
          <div className="text-center py-16">
            <div className={`${getInfoCardClasses()} max-w-md mx-auto`}>
              <Home className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                No Properties Listed
              </h2>
              <p className="text-gray-600 mb-6">
                You haven't listed any properties yet. Start by adding your first property to the marketplace.
              </p>
              <Link
                to="/dalali"
                className={BUTTON_STYLES.primary}
                aria-label="Add your first property to the marketplace"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Your First Property
              </Link>
            </div>
          </div>
        ) : (
          // Properties Grid
          <div>
            <div className={LAYOUT_STYLES.sectionSpacing}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Your Properties ({userProperties.length})
                  </h2>
                  <p className="text-gray-600">
                    Manage and view your listed properties
                  </p>
                </div>
                <Link
                  to="/dalali"
                  className={BUTTON_STYLES.primary}
                  aria-label="Add a new property listing"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Add Property
                </Link>
              </div>
            </div>
            
            <div className={LAYOUT_STYLES.cardGrid} role="list" aria-label="Your property listings">
              {userProperties.map((property, index) => (
                <PropertyCard 
                  key={property.id} 
                  property={property} 
                  currentUserId={currentUserId}
                  onEdit={handleEditProperty}
                  onDelete={handleDeleteProperty}
                  isUpdating={updatePropertyMutation.isPending && editingProperty?.id === property.id}
                  isDeleting={deletePropertyMutation.isPending && deletingPropertyId === property.id}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Property Edit Modal */}
      {editingProperty && (
        <PropertyEditModal
          property={editingProperty}
          isOpen={Boolean(editingProperty)}
          onClose={handleCloseEditModal}
          onSave={handleSaveProperty}
          isSubmitting={updatePropertyMutation.isPending}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title" aria-describedby="delete-dialog-description">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" aria-hidden="true" />
              </div>
              <div>
                <h2 id="delete-dialog-title" className="text-lg font-semibold text-gray-900">
                  Delete Property
                </h2>
                <p className="text-sm text-gray-600">
                  This action cannot be undone
                </p>
              </div>
            </div>
            
            <p id="delete-dialog-description" className="text-gray-700 mb-6">
              Are you sure you want to delete this property? This will permanently remove the listing from the marketplace.
            </p>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                disabled={deletePropertyMutation.isPending}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                disabled={deletePropertyMutation.isPending}
                aria-describedby="delete-dialog-description"
              >
                {deletePropertyMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    Delete Property
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Memoized Property Card Component for better performance
const PropertyCard = React.memo<{ 
  property: Property; 
  currentUserId: string | null;
  onEdit: (property: Property) => void;
  onDelete: (propertyId: string) => void;
  isUpdating?: boolean;
  isDeleting?: boolean;
  index: number;
}>(({ property, currentUserId, onEdit, onDelete, isUpdating = false, isDeleting = false, index }) => {
  const navigate = useNavigate();

  // Memoized handlers to prevent unnecessary re-renders
  const handleViewProperty = useCallback(() => {
    navigate(`/property/${property.id}`);
  }, [navigate, property.id]);

  const handleEditProperty = useCallback(() => {
    onEdit(property);
  }, [onEdit, property]);

  const handleDeleteProperty = useCallback(() => {
    onDelete(property.id);
  }, [onDelete, property.id]);

  // Memoized computed values
  const isOwner = useMemo(() => {
    return currentUserId && property.createdBy === currentUserId;
  }, [currentUserId, property.createdBy]);

  const formattedPrice = useMemo(() => {
    return property.price.toLocaleString();
  }, [property.price]);

  const displayFeatures = useMemo(() => {
    if (!property.features || property.features.length === 0) return null;
    return {
      visible: property.features.slice(0, 3),
      remaining: Math.max(0, property.features.length - 3)
    };
  }, [property.features]);

  return (
    <article 
      className={getCardClasses()}
      role="listitem"
      style={ANIMATION_STYLES.entrance(index)}
    >
      {/* Loading overlay for individual property actions */}
      {(isUpdating || isDeleting) && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10" role="status" aria-live="polite">
          <div className="text-center">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-1" aria-hidden="true" />
            <p className="text-xs text-gray-600">
              {isUpdating ? "Updating..." : "Deleting..."}
            </p>
          </div>
        </div>
      )}
      
      {/* Property Image */}
      <div className={`h-48 bg-gray-100 relative rounded-xl overflow-hidden mb-6 ${ANIMATION_STYLES.cardHover}`}>
        {property.image ? (
          <img
            src={property.image}
            alt={`Property image for ${property.title}`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Home className="w-12 h-12 text-gray-300" aria-hidden="true" />
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-xs font-medium text-gray-700 rounded-full shadow-sm" aria-label={`Property type: ${property.type}`}>
            {property.type === "House" ? "घर" : "जग्गा"}
          </span>
        </div>
      </div>

      {/* Property Details */}
      <div>
        <h3 className={TYPOGRAPHY_STYLES.cardTitle}>
          {property.title}
        </h3>
        
        {property.description && (
          <p className={`${TYPOGRAPHY_STYLES.cardDescription} mb-4 line-clamp-2`}>
            {property.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-6">
          <span className="text-2xl font-bold text-blue-600" aria-label={`Price: ${formattedPrice} Rupees`}>
            Rs. {formattedPrice}
          </span>
        </div>

        {/* Features */}
        {displayFeatures && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2" role="list" aria-label="Property features">
              {displayFeatures.visible.map((feature, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-50 text-xs text-blue-600 rounded-full font-medium"
                  role="listitem"
                >
                  {feature}
                </span>
              ))}
              {displayFeatures.remaining > 0 && (
                <span className="px-3 py-1 bg-blue-50 text-xs text-blue-600 rounded-full font-medium" role="listitem">
                  +{displayFeatures.remaining} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Contact Info */}
        <address className="text-sm text-gray-600 mb-6 not-italic p-4 bg-gray-50 rounded-lg">
          <p className="font-semibold text-gray-800">{property.ownerName}</p>
          <p className="text-gray-600">{property.contact}</p>
        </address>

        {/* Action Buttons */}
        <div className="flex gap-3" role="group" aria-label="Property actions">
          <button
            onClick={handleViewProperty}
            className={`flex-1 ${BUTTON_STYLES.action}`}
            aria-label={`View details for ${property.title}`}
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            View Details
          </button>
          
          {/* Show Edit and Delete buttons only for property owners */}
          {isOwner && (
            <>
              <button
                onClick={handleEditProperty}
                disabled={isUpdating || isDeleting}
                className={BUTTON_STYLES.edit}
                title="Edit Property"
                aria-label={`Edit ${property.title}`}
              >
                {isUpdating ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Edit className="w-4 h-4" aria-hidden="true" />
                )}
                Edit
              </button>
              
              <button
                onClick={handleDeleteProperty}
                disabled={isUpdating || isDeleting}
                className={BUTTON_STYLES.delete}
                title="Delete Property"
                aria-label={`Delete ${property.title}`}
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                )}
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
});

PropertyCard.displayName = 'PropertyCard';

export default MyListingsView;