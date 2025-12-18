import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";

export function SignInForm() {
  const { signIn } = useAuthActions();
  const registerAsProvider = useMutation(api.providers.registerAsProvider);
  const navigate = useNavigate();
  const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
  const [submitting, setSubmitting] = useState(false);
  const [role, setRole] = useState<"customer" | "provider">("customer");
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<Date | null>(null);
  const [providerData, setProviderData] = useState({
    name: "",
    phone: "",
    location: "",
    specialties: [] as string[],
    serviceRadius: 25,
  });
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProviderDataChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "specialties") {
      setProviderData({ ...providerData, specialties: value.split(",").map(s => s.trim()) });
    } else {
      setProviderData({ ...providerData, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutUntil && new Date() < lockoutUntil) {
      setError("Too many failed attempts. Please try again later.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      if (flow === "signIn") {
        await signIn("password", { email: formData.email, password: formData.password, flow: "signIn" });
        navigate("/");
      } else {
        // Sign up
        await signIn("password", {
          email: formData.email,
          password: formData.password,
          flow: "signUp"
        });

        if (role === "provider") {
          await registerAsProvider({
            name: providerData.name,
            phone: providerData.phone,
            location: providerData.location,
            specialties: providerData.specialties,
            serviceRadius: providerData.serviceRadius,
          });
        }

        navigate("/");
      }
    } catch {
      setFailedAttempts(failedAttempts + 1);
      if (failedAttempts >= 4) {
        setLockoutUntil(new Date(Date.now() + 15 * 60 * 1000)); // 15 minutes
      }
      setError("Invalid credentials or sign-up failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFlow = () => {
    setFlow(flow === "signIn" ? "signUp" : "signIn");
    setError("");
  };

  return (
    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
      <div className="rounded-md shadow-sm -space-y-px">
        <div>
          <label htmlFor="email" className="sr-only">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
            placeholder="Email address"
            value={formData.email}
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label htmlFor="password" className="sr-only">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
            placeholder="Password"
            value={formData.password}
            onChange={handleInputChange}
          />
        </div>
      </div>

      {flow === "signUp" && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <div className="mt-2">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="role"
                  value="customer"
                  checked={role === "customer"}
                  onChange={() => setRole("customer")}
                  className="form-radio"
                />
                <span className="ml-2">Customer</span>
              </label>
              <label className="inline-flex items-center ml-6">
                <input
                  type="radio"
                  name="role"
                  value="provider"
                  checked={role === "provider"}
                  onChange={() => setRole("provider")}
                  className="form-radio"
                />
                <span className="ml-2">Service Provider</span>
              </label>
            </div>
          </div>

          {role === "provider" && (
            <div className="space-y-4">
              <div>
                <label htmlFor="providerName" className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  id="providerName"
                  name="name"
                  type="text"
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  value={providerData.name}
                  onChange={handleProviderDataChange}
                />
              </div>
              <div>
                <label htmlFor="providerPhone" className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  id="providerPhone"
                  name="phone"
                  type="tel"
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  value={providerData.phone}
                  onChange={handleProviderDataChange}
                />
              </div>
              <div>
                <label htmlFor="providerLocation" className="block text-sm font-medium text-gray-700">
                  Location
                </label>
                <input
                  id="providerLocation"
                  name="location"
                  type="text"
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  value={providerData.location}
                  onChange={handleProviderDataChange}
                />
              </div>
              <div>
                <label htmlFor="specialties" className="block text-sm font-medium text-gray-700">
                  Specialties (comma-separated)
                </label>
                <input
                  id="specialties"
                  name="specialties"
                  type="text"
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  value={providerData.specialties.join(", ")}
                  onChange={handleProviderDataChange}
                />
              </div>
              <div>
                <label htmlFor="serviceRadius" className="block text-sm font-medium text-gray-700">
                  Service Radius (km)
                </label>
                <input
                  id="serviceRadius"
                  name="serviceRadius"
                  type="number"
                  min="1"
                  max="100"
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  value={providerData.serviceRadius}
                  onChange={handleProviderDataChange}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="text-red-600 text-sm text-center">{error}</div>
      )}

      <div>
        <button
          type="submit"
          disabled={submitting}
          className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {submitting ? "Processing..." : flow === "signIn" ? "Sign In" : "Sign Up"}
        </button>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={toggleFlow}
          className="text-indigo-600 hover:text-indigo-500 text-sm"
        >
          {flow === "signIn" ? "Need an account? Sign up" : "Already have an account? Sign in"}
        </button>
      </div>
    </form>
  );
}
