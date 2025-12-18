import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import { toast } from "sonner";
import { ServiceBookingModal } from "./ServiceMarketplace";

export function ServiceDetailsPage() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lon: number} | null>(null);

  // Fetch service details
  const service = useQuery(api.services.getServiceById, {
    serviceId: serviceId as Id<"services">
  });

  // Fetch providers for this service
  const providers = useQuery(api.providers.getProvidersByService, {
    serviceCategory: service?.category || "",
    customerLat: userLocation?.lat,
    customerLon: userLocation?.lon,
  });

  // Fetch reviews for the best provider
  const bestProvider = providers?.[0];
  const providerReviews = useQuery(api.reviews.getProviderReviews, {
    providerId: bestProvider?._id,
  });

  // Request location for better provider matching
  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
          toast.success("Location captured for better provider matching!");
        },
        (error) => {
          toast.error("Unable to get location. You can still view service details.");
        }
      );
    }
  };

  // Calculate average rating
  const averageRating = providerReviews && providerReviews.length > 0
    ? providerReviews.reduce((sum, review) => sum + review.rating, 0) / providerReviews.length
    : 0;

  if (!service) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6">
        <ol className="flex items-center space-x-2 text-sm text-gray-600">
          <li><Link to="/" className="hover:text-blue-600">Home</Link></li>
          <li>/</li>
          <li><Link to="/" className="hover:text-blue-600">Services</Link></li>
          <li>/</li>
          <li className="text-gray-900 font-medium">{service.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Service Header */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {service.imageUrl && (
              <div className="h-64 bg-gray-200">
                <img
                  src={service.imageUrl}
                  alt={service.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{service.name}</h1>
                  <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    {service.category}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600 mb-1">₹{service.basePrice}</div>
                  <div className="text-sm text-gray-500">{service.duration} minutes</div>
                </div>
              </div>

              <button
                onClick={() => setShowBookingModal(true)}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Book Now
              </button>
            </div>
          </div>

          {/* Service Description */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Service Description</h2>
            <p className="text-gray-700 leading-relaxed">{service.description}</p>
          </div>

          {/* Reviews Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                Reviews & Ratings ({providerReviews?.length || 0})
              </h2>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <span className="text-yellow-400 text-lg">⭐</span>
                  <span className="font-semibold">{averageRating.toFixed(1)}</span>
                  <span className="text-gray-500">({providerReviews?.length || 0} reviews)</span>
                </div>
              </div>
            </div>

            {providerReviews && providerReviews.length > 0 ? (
              <div className="space-y-4">
                {providerReviews.slice(0, 3).map((review) => (
                  <div key={review._id} className="border-b border-gray-200 pb-4 last:border-b-0 last:pb-0">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={`text-lg ${
                                i < review.rating ? "text-yellow-400" : "text-gray-300"
                              }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">
                          {review.rating}/5
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">
                        {new Date(review._creationTime).toLocaleDateString()}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="text-gray-700 italic">"{review.comment}"</p>
                    )}
                    {review.service && (
                      <p className="text-sm text-gray-600 mt-1">Service: {review.service.name}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No reviews yet for this service.</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Provider Preview */}
          {bestProvider && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Service Provider</h3>
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold text-lg">
                    {bestProvider.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium">{bestProvider.name}</h4>
                  <div className="flex items-center space-x-2">
                    <span className="text-yellow-400">⭐</span>
                    <span className="text-sm font-medium">{bestProvider.rating.toFixed(1)}</span>
                    <span className="text-sm text-gray-500">({bestProvider.totalJobs} jobs)</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Location:</strong> {bestProvider.location}</p>
                {bestProvider.distance && (
                  <p><strong>Distance:</strong> {bestProvider.distance} km away</p>
                )}
              </div>

              {bestProvider.isVerified && (
                <div className="mt-4 flex items-center space-x-2">
                  <span className="text-green-600">✓</span>
                  <span className="text-sm text-green-700 font-medium">Verified Provider</span>
                </div>
              )}

              {bestProvider.totalJobs >= 100 && (
                <div className="mt-2">
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {bestProvider.totalJobs}+ bookings completed
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Price Breakdown */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Price Breakdown</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Service Fee</span>
                <span>₹{service.basePrice}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Fee</span>
                <span>₹0</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span className="text-blue-600">₹{service.basePrice}</span>
              </div>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Why Choose Us?</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <span className="text-green-600 text-xl">✓</span>
                <span className="text-sm">Verified Professionals</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-blue-600 text-xl">🔒</span>
                <span className="text-sm">Secure Payments</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-yellow-400 text-xl">⭐</span>
                <span className="text-sm">Quality Guaranteed</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && service && (
        <ServiceBookingModal
          service={service}
          userLocation={userLocation}
          onClose={() => setShowBookingModal(false)}
        />
      )}
    </div>
  );
}
