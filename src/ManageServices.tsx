import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

export function ManageServices({ services }: { services: any[] }) {
  const [selectedService, setSelectedService] = useState<any>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  
  const generateUploadUrl = useMutation(api.services.generateUploadUrl);
  const updateServiceImage = useMutation(api.services.updateServiceImage);

  const handleImageUpload = async (service: any) => {
    if (!imageFile) {
      toast.error("Please select an image first");
      return;
    }

    setUploading(true);
    try {
      // Step 1: Get upload URL
      const postUrl = await generateUploadUrl();
      
      // Step 2: Upload the file
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": imageFile.type },
        body: imageFile,
      });
      
      const json = await result.json();
      if (!result.ok) {
        throw new Error(`Upload failed: ${JSON.stringify(json)}`);
      }
      
      // Step 3: Update service with image ID
      await updateServiceImage({
        serviceId: service._id,
        imageId: json.storageId,
      });
      
      toast.success("Service image updated successfully!");
      setSelectedService(null);
      setImageFile(null);
    } catch (error) {
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Manage Services</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <div key={service._id} className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Service Image */}
            <div className="h-48 bg-gray-200 relative">
              {service.imageUrl ? (
                <img
                  src={service.imageUrl}
                  alt={service.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  No Image
                </div>
              )}
              <button
                onClick={() => setSelectedService(service)}
                className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-xs hover:bg-blue-700"
              >
                {service.imageUrl ? "Change" : "Add"} Photo
              </button>
            </div>
            
            <div className="p-4">
              <h3 className="font-semibold text-lg mb-2">{service.name}</h3>
              <p className="text-gray-600 text-sm mb-2">{service.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-blue-600 font-bold">₹{service.basePrice}</span>
                <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {service.category}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Image Upload Modal */}
      {selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-semibold mb-4">
              Upload Image for {selectedService.name}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              {imageFile && (
                <div className="text-sm text-gray-600">
                  Selected: {imageFile.name}
                </div>
              )}
              
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedService(null);
                    setImageFile(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleImageUpload(selectedService)}
                  disabled={!imageFile || uploading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
