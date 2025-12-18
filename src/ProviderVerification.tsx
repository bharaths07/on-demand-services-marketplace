import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

interface ProviderVerificationProps {
  provider: any;
  onClose: () => void;
}

export function ProviderVerification({ provider, onClose }: ProviderVerificationProps) {
  const updateVerificationStatus = useMutation(api.providers.updateVerificationStatus);

  const handleVerificationUpdate = async (status: boolean) => {
    try {
      await updateVerificationStatus({ providerId: provider._id, isVerified: status });
      toast.success(`Provider ${status ? 'verified' : 'unverified'} successfully!`);
      onClose();
    } catch (error) {
      toast.error("Failed to update verification status");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Provider Verification</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">{provider.name}</h3>
              <p className="text-gray-600 mb-1">📍 {provider.location}</p>
              <p className="text-gray-600 mb-1">📞 {provider.phone}</p>
              <p className="text-gray-600 mb-2">⭐ {provider.rating.toFixed(1)} ({provider.totalJobs} jobs)</p>

              <div className="flex flex-wrap gap-1 mb-3">
                {provider.specialties.map((specialty: string) => (
                  <span
                    key={specialty}
                    className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                  >
                    {specialty}
                  </span>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">Status:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  provider.isVerified
                    ? "bg-green-100 text-green-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}>
                  {provider.isVerified ? "Verified" : "Pending Verification"}
                </span>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Verification Checklist</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Identity verification completed</li>
                <li>• Background check passed</li>
                <li>• Service quality standards met</li>
                <li>• Insurance coverage confirmed</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleVerificationUpdate(false)}
                className="flex-1 px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50"
              >
                Unverify
              </button>
              <button
                onClick={() => handleVerificationUpdate(true)}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Verify Provider
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
