import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { ProfileEditModal } from "./ProfileEditModal";

function calculateBookingStats(bookings: any[]) {
  const total = bookings.length;
  const pending = bookings.filter(b => b.status === 'pending').length;
  const completed = bookings.filter(b => b.status === 'completed').length;
  return { total, pending, completed };
}

export function Profile() {
  const [showEditModal, setShowEditModal] = useState(false);
  const currentUser = useQuery(api.auth.loggedInUser);
  const currentProvider = useQuery(api.providers.getCurrentProvider);
  const myBookings = useQuery(api.bookings.getMyBookings);

  if (!currentUser) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Please sign in to view your profile.</p>
      </div>
    );
  }

  const bookingStats = myBookings ? calculateBookingStats(myBookings) : { total: 0, pending: 0, completed: 0 };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">My Profile</h2>
          <button
            onClick={() => setShowEditModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Edit Profile
          </button>
        </div>

        <div className="space-y-6">
          {/* User Section */}
          <div className="border-b pb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name
                </label>
                <p className="text-gray-900">{currentUser.name || "Not set"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <p className="text-gray-900">{currentUser.phone || "Not set"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <p className="text-gray-900">{currentUser.email}</p>
              </div>
            </div>
          </div>

          {/* Location Section */}
          <div className="border-b pb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Location</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {currentProvider ? "Service Area" : "Location"}
              </label>
              <p className="text-gray-900">
                {currentProvider ? currentProvider.location : (currentUser.location || "Not set")}
              </p>
            </div>
          </div>

          {/* Booking Stats */}
          <div className="border-b pb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Statistics</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{bookingStats.total}</p>
                <p className="text-sm text-gray-600">Total Bookings</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{bookingStats.pending}</p>
                <p className="text-sm text-gray-600">Pending</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{bookingStats.completed}</p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
            </div>
          </div>

          {currentProvider && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Radius
                </label>
                <p className="text-gray-900">{currentProvider.serviceRadius} km</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specialties
                </label>
                <div className="flex flex-wrap gap-2">
                  {currentProvider.specialties.map((specialty: string) => (
                    <span
                      key={specialty}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{currentProvider.rating.toFixed(1)}</p>
                  <p className="text-sm text-gray-600">Rating</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{currentProvider.totalJobs}</p>
                  <p className="text-sm text-gray-600">Total Jobs</p>
                </div>
                <div className="text-center">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    currentProvider.isVerified
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}>
                    {currentProvider.isVerified ? "Verified" : "Pending"}
                  </span>
                  <p className="text-sm text-gray-600 mt-1">Status</p>
                </div>
              </div>
            </>
          )}

          {!currentProvider && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Become a Service Provider
              </h3>
              <p className="text-blue-700 mb-4">
                Join our network of professionals and start earning by providing services to customers.
              </p>
              <button
                onClick={() => setShowEditModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Register as Provider
              </button>
            </div>
          )}
        </div>
      </div>

      {showEditModal && (
        <ProfileEditModal
          user={currentUser}
          provider={currentProvider}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </div>
  );
}
