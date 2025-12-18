import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import { toast } from "sonner";
import { ManageServices } from "./ManageServices";
import { ReviewModal } from "./ReviewModal";
import { Link } from "react-router-dom";

// Component definitions moved to top to avoid TypeScript errors
function BrowseServices({
  services,
  categories,
  selectedCategory,
  onCategoryChange,
  userLocation
}: {
  services: any[];
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  userLocation: {lat: number, lon: number} | null;
}) {
  const [selectedService, setSelectedService] = useState<any>(null);
  const [formData, setFormData] = useState({ location: "" });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [priceRange, setPriceRange] = useState<{min: string, max: string}>({min: "", max: ""});
  const [ratingFilter, setRatingFilter] = useState<boolean>(false);
  const [maxDistance, setMaxDistance] = useState<string>("");
  const [showLocationBanner, setShowLocationBanner] = useState<boolean>(true);

  // Get providers for all categories to show on cards
  const allProviders = useQuery(api.providers.listProviders, {
    customerLat: userLocation?.lat,
    customerLon: userLocation?.lon,
  });

  // Filter services based on search query, price, rating, and distance
  const filteredServices = services.filter(service => {
    const matchesCategory = !selectedCategory || service.category === selectedCategory;

    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPrice = (!priceRange.min || service.basePrice >= parseInt(priceRange.min)) &&
      (!priceRange.max || service.basePrice <= parseInt(priceRange.max));

    // For rating filter, we'd need provider data - simplified for now
    const matchesRating = !ratingFilter || true; // Placeholder

    // Distance filter - simplified for now, would need provider location data
    const matchesDistance = !maxDistance || true; // Placeholder

    return matchesCategory && matchesSearch && matchesPrice && matchesRating && matchesDistance;
  });

  return (
    <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Available Services</h2>

        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search services, providers, or categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => onCategoryChange("")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === ""
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            All Categories
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Advanced Filters */}
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Price Range:</label>
              <input
                type="number"
                placeholder="Min"
                value={priceRange.min}
                onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
              />
              <span className="text-gray-500">-</span>
              <input
                type="number"
                placeholder="Max"
                value={priceRange.max}
                onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="rating-filter"
                checked={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="rating-filter" className="text-sm font-medium text-gray-700">
                4★ & above only
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 mb-2">No services found matching your criteria.</p>
            <p className="text-sm text-gray-400">Try adjusting your filters or search terms.</p>
          </div>
        ) : (
          filteredServices.map((service) => {
            // Find providers for this service category
            const serviceProviders = allProviders?.filter(p =>
              p.specialties.includes(service.category)
            ) || [];

            // Get the best provider (highest rated, closest if location enabled)
            const bestProvider = serviceProviders.length > 0 ? serviceProviders[0] : null;

            return (
              <div
                key={service._id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Service Image */}
                {service.imageUrl && (
                  <div className="h-48 bg-gray-200">
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                      {bestProvider && (
                        <p className="text-sm text-gray-600">by {bestProvider.name}</p>
                      )}
                    </div>
                    <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {service.category}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-4">{service.description}</p>

                  {/* Provider Info */}
                  {bestProvider && (
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          <span className="text-yellow-400">⭐</span>
                          <span className="text-sm font-medium">{bestProvider.rating.toFixed(1)}</span>
                        </div>
                        {bestProvider.distance && (
                          <span className="text-sm text-gray-500">• {bestProvider.distance}km away</span>
                        )}
                      </div>
                      {bestProvider.isVerified && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                          ✓ Verified
                        </span>
                      )}
                    </div>
                  )}

                  {/* Trust Signals */}
                  <div className="mb-3 flex flex-wrap gap-1">
                    {bestProvider && bestProvider.totalJobs >= 100 && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {bestProvider.totalJobs}+ bookings completed
                      </span>
                    )}
                    {bestProvider && bestProvider.isVerified && (
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                        ✓ Background Verified
                      </span>
                    )}
                    {bestProvider && bestProvider.rating >= 4.5 && (
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                        🏆 Top Rated
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-blue-600">₹{service.basePrice}</span>
                    <span className="text-sm text-gray-500">{service.duration} mins</span>
                  </div>

                  <Link
                    to={`/service/${service._id}`}
                    className="w-full mt-4 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors inline-block text-center"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>


    </div>
  );
}

export function ServiceBookingModal({
  service,
  userLocation,
  onClose
}: {
  service: any;
  userLocation: {lat: number, lon: number} | null;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    scheduledDate: "",
    scheduledTime: "",
    address: "",
    phone: "",
    notes: "",
  });
  
  const providers = useQuery(api.providers.getProvidersByService, { 
    serviceCategory: service.category,
    customerLat: userLocation?.lat,
    customerLon: userLocation?.lon,
  });
  const [selectedProvider, setSelectedProvider] = useState<Id<"serviceProviders"> | null>(null);
  const createBooking = useMutation(api.bookings.createBooking);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvider) {
      toast.error("Please select a service provider");
      return;
    }

    try {
      await createBooking({
        providerId: selectedProvider,
        serviceId: service._id,
        ...formData,
        customerLatitude: userLocation?.lat,
        customerLongitude: userLocation?.lon,
      });
      toast.success("Booking created successfully!");
      onClose();
    } catch (error) {
      toast.error("Failed to create booking");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">Book {service.name}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Provider Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Provider {userLocation && "(Sorted by distance)"}
              </label>
              <div className="space-y-2">
                {providers?.map((provider) => (
                  <div
                    key={provider._id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedProvider === provider._id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedProvider(provider._id)}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">{provider.name}</p>
                        <p className="text-sm text-gray-600">
                          {provider.location}
                          {provider.distance && (
                            <span className="ml-2 text-blue-600">
                              • {provider.distance}km away
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">⭐ {provider.rating.toFixed(1)}</p>
                        <p className="text-xs text-gray-500">{provider.totalJobs} jobs</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Select a date"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Time
                </label>
                <input
                  type="time"
                  required
                  value={formData.scheduledTime}
                  onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title="Select a time"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <textarea
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Enter your address"
                title="Enter your address"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your phone number"
                title="Enter your phone number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Additional Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="Enter additional notes"
                title="Enter additional notes"
              />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Amount:</span>
                <span className="text-xl font-bold text-blue-600">₹{service.basePrice}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Book Service
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function MyBookings({ bookings, isProvider }: { bookings: any[]; isProvider?: boolean }) {
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<any>(null);
  const cancelBooking = useMutation(api.bookings.cancelBooking);

  const handleCancelBooking = async (bookingId: Id<"bookings">) => {
    try {
      await cancelBooking({ bookingId });
      toast.success("Booking cancelled successfully");
    } catch (error) {
      toast.error("Failed to cancel booking");
    }
  };

  const handlePayment = (booking: any) => {
    // Placeholder payment functionality
    toast.info("Payment integration coming soon!");
  };

  // Add review data to bookings
  const bookingsWithReviews = bookings.map(booking => ({
    ...booking,
    review: null, // For now, we'll assume no reviews exist
  }));

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {isProvider ? "Provider Bookings" : "My Bookings"}
      </h2>

      {bookings.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No bookings yet. Browse services to get started!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookingsWithReviews.map((booking) => (
            <div key={booking._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{booking.service?.name}</h3>
                  <p className="text-gray-600">Provider: {booking.provider?.name}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  booking.status === "completed" ? "bg-green-100 text-green-800" :
                  booking.status === "confirmed" ? "bg-blue-100 text-blue-800" :
                  booking.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                  "bg-red-100 text-red-800"
                }`}>
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <p><strong>Date:</strong> {booking.scheduledDate}</p>
                  <p><strong>Time:</strong> {booking.scheduledTime}</p>
                </div>
                <div>
                  <p><strong>Amount:</strong> ₹{booking.totalAmount}</p>
                  <p><strong>Payment:</strong> {booking.paymentStatus}</p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-sm text-gray-600">
                  <strong>Address:</strong> {booking.address}
                </p>
              </div>

              {/* Action buttons */}
              <div className="mt-4 flex gap-2">
                {!isProvider && booking.status === "pending" && (
                  <button
                    onClick={() => handleCancelBooking(booking._id)}
                    className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                  >
                    Cancel Booking
                  </button>
                )}
                {!isProvider && booking.status === "completed" && booking.paymentStatus === "pending" && (
                  <button
                    onClick={() => handlePayment(booking)}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                  >
                    Pay Now
                  </button>
                )}
                {!isProvider && booking.status === "completed" && (
                  <button
                    onClick={() => setSelectedBookingForReview(booking)}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                  >
                    {booking.review ? "View Review" : "Leave Review"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {selectedBookingForReview && (
        <ReviewModal
          booking={selectedBookingForReview}
          onClose={() => setSelectedBookingForReview(null)}
        />
      )}
    </div>
  );
}

function MyReviews() {
  const myReviews = useQuery(api.reviews.getMyReviews);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">My Reviews</h2>

      {!myReviews || myReviews.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No reviews yet. Complete a service to leave a review!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {myReviews.map((review) => (
            <div key={review._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{review.service?.name}</h3>
                  <p className="text-gray-600">Provider: {review.provider?.name}</p>
                </div>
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
                  <span className="text-sm text-gray-600 ml-2">
                    {review.rating}/5
                  </span>
                </div>
              </div>

              {review.comment && (
                <div className="mb-4">
                  <p className="text-gray-700 italic">"{review.comment}"</p>
                </div>
              )}

              <div className="text-sm text-gray-500">
                <p>Reviewed on {new Date(review._creationTime).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}





export function ServiceMarketplace() {
  const [currentUserLocation, setCurrentUserLocation] = useState<{lat: number, lon: number} | null>(null);
  const [currentCategory, updateCategory] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("browse"); // Initialize activeTab

  // Fetch data for all tabs
  const allServices = useQuery(api.services.listServices);
  const serviceCategories = useQuery(api.services.getServiceCategories);
  const myBookings = useQuery(api.bookings.getMyBookings);
  const providerDetails = useQuery(api.providers.getCurrentProvider);
  const providerJobList = useQuery(api.bookings.getProviderBookings);

  // Get providers for distance calculation
  const allProviders = useQuery(api.providers.listProviders, {
    customerLat: currentUserLocation?.lat,
    customerLon: currentUserLocation?.lon,
  });

  const tabs = [
    { id: "browse", label: "Browse Services", count: allServices?.length || 0 },
    { id: "bookings", label: "My Bookings", count: myBookings?.filter((b: any) => b.status === "pending" || b.status === "confirmed").length || 0 },
    { id: "reviews", label: "My Reviews" },
  ];

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
          toast.success("Location enabled! Showing nearby providers.");
        },
        (error) => {
          toast.error("Unable to get location. You can still browse services.");
        }
      );
    }
  };

  // Calculate distance range for banner
  const getDistanceRange = () => {
    if (!allProviders || allProviders.length === 0) return "5-10";

    const distances = allProviders
      .map(p => p.distance)
      .filter(d => d !== null && d > 0)
      .sort((a, b) => a! - b!);

    if (distances.length === 0) return "5-10";

    const minDistance = Math.floor(distances[0]!);
    const maxDistance = Math.ceil(distances[distances.length - 1]!);

    return `${minDistance}-${maxDistance}`;
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "browse":
        return (
          <BrowseServices
            services={allServices || []}
            categories={serviceCategories || []}
            selectedCategory={currentCategory}
            onCategoryChange={updateCategory}
            userLocation={currentUserLocation}
          />
        );
      case "bookings":
        return <MyBookings bookings={myBookings || []} />;
      case "reviews":
        return <MyReviews />;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Location Banner */}
      {!currentUserLocation && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-blue-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="text-sm text-blue-600">
                Enable location to see providers near you.
              </p>
            </div>
            <button
              type="button"
              onClick={requestLocation}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
            >
              Enable Location
            </button>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-2 py-0.5 px-2 rounded-full text-xs bg-blue-100 text-blue-600">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {renderTabContent()}
      </div>
    </div>
  );
}
