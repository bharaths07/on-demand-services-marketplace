import { Authenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Outlet } from "react-router-dom";

export function AppLayout() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { signOut } = useAuthActions();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="text-xl font-bold text-gray-900">
                Service Marketplace
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Authenticated>
                {(() => {
                  const user = useQuery(api.auth.loggedInUser);
                  return (
                    <>
                      <button className="text-gray-700 hover:text-gray-900 text-xl">
                        🔔
                      </button>
                      <div className="relative">
                        <button
                          onClick={() => setDropdownOpen(!dropdownOpen)}
                          className="flex items-center space-x-2 text-gray-700 hover:text-gray-900"
                        >
                          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-sm font-medium">
                            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <span>{user?.name || 'User'}</span>
                        </button>
                        {dropdownOpen && (
                          <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
                            <Link
                              to="/profile"
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              onClick={() => setDropdownOpen(false)}
                            >
                              My Profile
                            </Link>
                            <button
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              onClick={() => setDropdownOpen(false)}
                            >
                              Settings
                            </button>
                            <div className="border-t">
                              <button
                                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                onClick={() => {
                                  setDropdownOpen(false);
                                  void signOut();
                                }}
                              >
                                Sign Out
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}
              </Authenticated>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
