import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Reservation from './pages/Reservation';
import Contact from './pages/Contact';
import Legal from './pages/Legal';
import GiftVouchers from './pages/GiftVouchers';
import Faq from './pages/Faq';
import ProjectTracker from './utils/ProjectTracker';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/backoffice/ProtectedRoute';
import { BackofficeLayout } from './components/backoffice/BackofficeLayout';
import { BackofficeLogin } from './pages/backoffice/Login';
import { BackofficeDashboard } from './pages/backoffice/Dashboard';
import BookingsCalendar from './pages/backoffice/BookingsCalendar';
import AvailabilityManager from './pages/backoffice/AvailabilityManager';
import BackofficePayments from './pages/backoffice/Payments';
import { ServiceManager } from './pages/backoffice/ServiceManager';
import ScrollToTop from './components/ScrollToTop';
import { CookieBanner } from './components/CookieBanner';
import { useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { initCookieConsent, trackPageView } from './utils/cookieConsent';
import PaymentStatus from './pages/PaymentStatus';

function AnalyticsTracker() {
  const location = useLocation();
  const didInitRef = useRef(false);
  const lastPathRef = useRef<string>('');

  // Initialize Cookie Consent once
  useEffect(() => {
    if (!didInitRef.current) {
      initCookieConsent();
      didInitRef.current = true;
    }
  }, []);

  // Track SPA route changes (pathname + search), include title
  useEffect(() => {
    const path = location.pathname + location.search;
    // Prevent duplicate sends in React 18 StrictMode during development
    if (import.meta.env.DEV && lastPathRef.current === path) {
      return;
    }
    lastPathRef.current = path;
    trackPageView(path, typeof document !== 'undefined' ? document.title : undefined);
  }, [location.pathname, location.search]);

  return null;
}


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AnalyticsTracker />
        <ScrollToTop />
        <CookieBanner />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="services" element={<Services />} />
            <Route path="a-propos" element={<About />} />
            <Route path="reservation" element={<Reservation />} />
            <Route path="bons-cadeaux" element={<GiftVouchers />} />
            <Route path="paiement" element={<PaymentStatus />} />
            <Route path="faq" element={<Faq />} />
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
            <Route path="payments" element={<BackofficePayments />} />
            <Route path="services" element={<ServiceManager />} />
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
