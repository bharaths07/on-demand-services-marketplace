import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

interface ProfileEditModalProps {
  user: any;
  provider: any;
  onClose: () => void;
}

export function ProfileEditModal({ user, provider, onClose }: ProfileEditModalProps) {
  const [formData, setFormData] = useState({
    name: provider?.name || user?.name || "",
    phone: provider?.phone || user?.phone || "",
    location: provider?.location || user?.location || "",
    serviceRadius: provider?.serviceRadius || 25,
    bio: provider?.bio || "",
    experience: provider?.experience || "",
    yearsOfExperience: provider?.yearsOfExperience || "",
    specialties: provider?.specialties || [],
  });

  const updateProvider = useMutation(api.providers.updateProviderProfile);
  const registerAsProvider = useMutation(api.providers.registerAsProvider);
  const updateUserProfile = useMutation(api.auth.updateUserProfile || api.auth.someOtherFunction); // Replace 'someOtherFunction' with the correct function if applicable

  const isProvider = !!provider;

  const serviceCategories = [
    "Plumbing", "Electrical", "Cleaning", "Carpentry",
    "Painting", "AC Repair", "Appliance Repair", "Pest Control"
  ];

  const handleSpecialtyToggle = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter(s => s !== specialty)
        : [...prev.specialties, specialty]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (isProvider) {
        // Update existing provider profile
        await updateProvider({
          name: formData.name,
          phone: formData.phone,
          location: formData.location,
          serviceRadius: formData.serviceRadius,
          bio: formData.bio,
          experience: formData.experience,
          yearsOfExperience: parseInt(formData.yearsOfExperience) || 0,
          specialties: formData.specialties,
        });
        toast.success("Profile updated successfully!");
      } else {
        // Check if user wants to register as provider or just update user profile
        const wantsToBeProvider = formData.specialties.length > 0;

        if (wantsToBeProvider) {
          // Register as new provider
          await registerAsProvider({
            name: formData.name,
            phone: formData.phone,
            location: formData.location,
            serviceRadius: formData.serviceRadius,
            specialties: formData.specialties,
          });
          toast.success("Successfully registered as a provider!");
        } else {
          // Update user profile only
          await updateUserProfile({
            name: formData.name,
            phone: formData.phone,
            location: formData.location,
          });
          toast.success("Profile updated successfully!");
        }
      }
      onClose();
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">
              {isProvider ? "Edit Profile" : "Become a Service Provider"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isProvider ? "Business Name" : "Full Name"}
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Area
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Mumbai, Bangalore, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Radius (km)
                </label>
                <input
                  type="number"
                  min="5"
                  max="100"
                  value={formData.serviceRadius}
                  onChange={(e) => setFormData({ ...formData, serviceRadius: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Provider-specific fields */}
            {isProvider && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bio
                  </label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Tell customers about yourself and your services..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Experience & Qualifications
                  </label>
                  <textarea
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Describe your experience, certifications, and qualifications..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={formData.yearsOfExperience}
                    onChange={(e) => setFormData({ ...formData, yearsOfExperience: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

            {/* Specialties */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialties (Select all that apply)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {serviceCategories.map((category) => (
                  <label key={category} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={formData.specialties.includes(category)}
                      onChange={() => handleSpecialtyToggle(category)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm">{category}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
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
                {isProvider ? "Update Profile" : "Register as Provider"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
