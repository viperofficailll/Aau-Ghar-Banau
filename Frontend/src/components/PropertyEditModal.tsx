import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
import { X, Upload, ImageIcon, Phone, MapPin, Loader2 } from "lucide-react";
import type { Property } from "../types";

interface PropertyEditModalProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedProperty: Partial<Property>, imageFile?: File) => void;
  isSubmitting?: boolean;
}

type PropertyFormInput = {
  title: string;
  description?: string;
  price: number;
  type: "Land" | "House";
  features?: string;
  contact: string;
  ownerName: string;
  image?: FileList;
};

const PropertyEditModal: React.FC<PropertyEditModalProps> = React.memo(({
  property,
  isOpen,
  onClose,
  onSave,
  isSubmitting = false,
}) => {
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PropertyFormInput>();

  // Pre-populate form with existing property data
  useEffect(() => {
    if (isOpen && property) {
      reset({
        title: property.title,
        description: property.description || "",
        price: property.price,
        type: property.type,
        features: property.features?.join(", ") || "",
        contact: property.contact,
        ownerName: property.ownerName,
      });
      
      // Set preview image if property has an image
      if (property.image) {
        setPreviewImage(property.image);
      } else {
        setPreviewImage(null);
      }
    }
  }, [isOpen, property, reset]);

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPreviewImage(URL.createObjectURL(e.target.files[0]));
    }
  }, []);

  const onSubmit = useCallback((data: PropertyFormInput) => {
    // Convert features string back to array
    const featuresArray = data.features
      ? data.features.split(",").map((f) => f.trim()).filter((f) => f.length > 0)
      : [];

    const updatedProperty: Partial<Property> = {
      title: data.title,
      description: data.description || "",
      price: data.price,
      type: data.type,
      features: featuresArray,
      contact: data.contact,
      ownerName: data.ownerName,
    };

    // Get image file if selected
    const imageFile = data.image && data.image.length > 0 ? data.image[0] : undefined;

    onSave(updatedProperty, imageFile);
  }, [onSave]);

  const handleClose = useCallback(() => {
    reset();
    setPreviewImage(null);
    onClose();
  }, [reset, onClose]);

  // Memoized location display
  const locationDisplay = useMemo(() => {
    return `${property.lat.toFixed(4)}, ${property.lng.toFixed(4)}`;
  }, [property.lat, property.lng]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
      <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200 border border-gray-100 relative">
        {/* Loading overlay when submitting */}
        {isSubmitting && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center z-10" role="status" aria-live="polite">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" aria-hidden="true" />
              <p className="text-gray-600 font-medium">Saving changes...</p>
            </div>
          </div>
        )}
        
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 id="edit-modal-title" className="text-xl font-bold text-gray-900">
            Edit Property
          </h2>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-1 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            aria-label="Close edit property dialog"
          >
            <X className="w-6 h-6 text-gray-500 hover:text-red-500" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Image Upload */}
          <div className="relative group">
            <label htmlFor="property-image" className="block text-sm font-medium text-gray-700 mb-1">
              Image (Optional)
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                previewImage
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
              }`}
            >
              <input
                id="property-image"
                type="file"
                accept="image/*"
                {...register("image")}
                onChange={(e) => {
                  register("image").onChange(e);
                  handleImageChange(e);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isSubmitting}
                aria-describedby="image-help"
              />
              {previewImage ? (
                <div className="relative h-40 w-full rounded overflow-hidden">
                  <img
                    src={previewImage}
                    alt="Property preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white font-medium flex items-center">
                      <Upload className="w-4 h-4 mr-2" aria-hidden="true" /> Change Image
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center text-gray-500">
                  <ImageIcon className="w-8 h-8 mb-2 text-gray-400" aria-hidden="true" />
                  <span className="text-sm">
                    Click to upload image
                  </span>
                </div>
              )}
            </div>
            <p id="image-help" className="text-xs text-gray-500 mt-1">
              Upload an image to showcase your property
            </p>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="property-title" className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500" aria-label="required">*</span>
            </label>
            <input
              id="property-title"
              {...register("title", { required: "Title is required" })}
              className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white disabled:bg-gray-50"
              placeholder="Property title..."
              disabled={isSubmitting}
              aria-invalid={errors.title ? "true" : "false"}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            {errors.title && (
              <p id="title-error" className="text-red-500 text-xs mt-1" role="alert">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Type and Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="property-type" className="block text-sm font-medium text-gray-700 mb-1">
                Type <span className="text-red-500" aria-label="required">*</span>
              </label>
              <select
                id="property-type"
                {...register("type", { required: "Type is required" })}
                className="w-full border border-gray-300 p-2 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 disabled:bg-gray-50"
                disabled={isSubmitting}
                aria-invalid={errors.type ? "true" : "false"}
                aria-describedby={errors.type ? "type-error" : undefined}
              >
                <option value="House" className="text-gray-900">
                  House
                </option>
                <option value="Land" className="text-gray-900">
                  Land
                </option>
              </select>
              {errors.type && (
                <p id="type-error" className="text-red-500 text-xs mt-1" role="alert">
                  {errors.type.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="property-price" className="block text-sm font-medium text-gray-700 mb-1">
                Price <span className="text-red-500" aria-label="required">*</span>
              </label>
              <input
                id="property-price"
                type="number"
                {...register("price", { 
                  required: "Price is required",
                  min: { value: 1, message: "Price must be greater than 0" }
                })}
                className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white disabled:bg-gray-50"
                disabled={isSubmitting}
                aria-invalid={errors.price ? "true" : "false"}
                aria-describedby={errors.price ? "price-error" : "price-help"}
              />
              <p id="price-help" className="text-xs text-gray-500 mt-1">
                Enter price in Rupees
              </p>
              {errors.price && (
                <p id="price-error" className="text-red-500 text-xs mt-1" role="alert">
                  {errors.price.message}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="property-description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="property-description"
              {...register("description")}
              className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white disabled:bg-gray-50"
              rows={3}
              placeholder="Property description..."
              disabled={isSubmitting}
              aria-describedby="description-help"
            />
            <p id="description-help" className="text-xs text-gray-500 mt-1">
              Describe the property features and location
            </p>
          </div>

          {/* Features */}
          <div>
            <label htmlFor="property-features" className="block text-sm font-medium text-gray-700 mb-1">
              Features
            </label>
            <input
              id="property-features"
              {...register("features")}
              className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white disabled:bg-gray-50"
              placeholder="Water, Parking, Garden (comma separated)"
              disabled={isSubmitting}
              aria-describedby="features-help"
            />
            <p id="features-help" className="text-xs text-gray-500 mt-1">
              Separate multiple features with commas
            </p>
          </div>

          {/* Owner Name */}
          <div>
            <label htmlFor="property-owner" className="block text-sm font-medium text-gray-700 mb-1">
              Owner Name <span className="text-red-500" aria-label="required">*</span>
            </label>
            <input
              id="property-owner"
              {...register("ownerName", {
                required: "Owner name is required",
              })}
              className="w-full border border-gray-300 p-2 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white disabled:bg-gray-50"
              placeholder="Owner full name"
              disabled={isSubmitting}
              aria-invalid={errors.ownerName ? "true" : "false"}
              aria-describedby={errors.ownerName ? "owner-error" : undefined}
            />
            {errors.ownerName && (
              <p id="owner-error" className="text-red-500 text-xs mt-1" role="alert">
                {errors.ownerName.message}
              </p>
            )}
          </div>

          {/* Contact */}
          <div>
            <label htmlFor="property-contact" className="block text-sm font-medium text-gray-700 mb-1">
              Contact <span className="text-red-500" aria-label="required">*</span>
            </label>
            <div className="relative">
              <input
                id="property-contact"
                {...register("contact", {
                  required: "Contact number is required",
                })}
                className="w-full border border-gray-300 p-2 pl-9 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white disabled:bg-gray-50"
                placeholder="98xxxxxxxx"
                disabled={isSubmitting}
                aria-invalid={errors.contact ? "true" : "false"}
                aria-describedby={errors.contact ? "contact-error" : "contact-help"}
              />
              <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" aria-hidden="true" />
            </div>
            <p id="contact-help" className="text-xs text-gray-500 mt-1">
              Enter a valid phone number
            </p>
            {errors.contact && (
              <p id="contact-error" className="text-red-500 text-xs mt-1" role="alert">
                {errors.contact.message}
              </p>
            )}
          </div>

          {/* Location Display */}
          <div className="text-sm text-gray-500 flex items-center bg-gray-50 p-2 rounded-lg">
            <MapPin className="w-4 h-4 mr-1 text-blue-500" aria-hidden="true" />
            <span aria-label={`Property location: Latitude ${property.lat.toFixed(4)}, Longitude ${property.lng.toFixed(4)}`}>
              Location: {locationDisplay}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              aria-describedby={isSubmitting ? "saving-status" : undefined}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span id="saving-status">Saving...</span>
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

PropertyEditModal.displayName = 'PropertyEditModal';

export default PropertyEditModal;