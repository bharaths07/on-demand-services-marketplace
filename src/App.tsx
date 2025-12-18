import { Authenticated, Unauthenticated } from "convex/react";
import { Toaster } from "sonner";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ServiceMarketplace } from "./ServiceMarketplace";
import { ServiceDetailsPage } from "./ServiceDetailsPage";
import { Profile } from "./Profile";
import { SignInPage } from "./SignInPage";
import { ProfileCompletionWizard } from "./ProfileCompletionWizard";
import { LandingPage } from "./LandingPage";
import { AppLayout } from "./AppLayout";
import { PublicLayout } from "./PublicLayout"; // Ensure the file 'PublicLayout.tsx' exists in the same directory
import { useState } from "react";

function App() {
  const [showProfileWizard, setShowProfileWizard] = useState(false);
  const [isProvider, setIsProvider] = useState(false);

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={
            <>
              <Unauthenticated>
                <LandingPage />
              </Unauthenticated>
              <Authenticated>
                <ServiceMarketplace />
              </Authenticated>
            </>
          } />
          <Route path="signin" element={<SignInPage />} />
        </Route>

        {/* Protected routes */}
        <Route path="/" element={<AppLayout />}>
          <Route path="service/:id" element={<ServiceDetailsPage />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>

      {showProfileWizard && (
        <ProfileCompletionWizard
          onComplete={() => setShowProfileWizard(false)}
          isProvider={isProvider}
        />
      )}

      <Toaster />
    </Router>
  );
}

export default App;
