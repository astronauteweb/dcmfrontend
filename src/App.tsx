import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Reservation from './pages/Reservation';
import Contact from './pages/Contact';
import Legal from './pages/Legal';
import ProjectTracker from './utils/ProjectTracker';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/backoffice/ProtectedRoute';
import { BackofficeLayout } from './components/backoffice/BackofficeLayout';
import { BackofficeLogin } from './pages/backoffice/Login';
import { BackofficeDashboard } from './pages/backoffice/Dashboard';
import BookingsCalendar from './pages/backoffice/BookingsCalendar';
import AvailabilityManager from './pages/backoffice/AvailabilityManager';
import ScrollToTop from './components/ScrollToTop';
import { GoogleAnalytics } from "./components/ui/GoogleAnalytics";
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { initGA, logPageView } from './utils/GA'; // <-- nouveau

function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    initGA(); // Initialisation GA
  }, []);

  useEffect(() => {
    logPageView(location.pathname); // Track chaque changement de route
  }, [location.pathname]);

  return null;
}


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AnalyticsTracker />
        <ScrollToTop />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="services" element={<Services />} />
            <Route path="a-propos" element={<About />} />
            <Route path="reservation" element={<Reservation />} />
            <Route path="contact" element={<Contact />} />
            <Route path="mentions-legales" element={<Legal />} />
          </Route>
          
          {/* Backoffice routes */}
          <Route path="/backoffice/login" element={<BackofficeLogin />} />
          <Route path="/backoffice" element={
            <ProtectedRoute>
              <BackofficeLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<BackofficeDashboard />} />
                        <Route path="bookings" element={<BookingsCalendar />} />
            <Route path="availabilities" element={<AvailabilityManager />} />
            <Route index element={<BackofficeDashboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

// Initialize project tracker
ProjectTracker.initialize();

export default App;
