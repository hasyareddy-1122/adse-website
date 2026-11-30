import { Suspense, lazy, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { PageTransition } from "./components/MotionPrimitives";
import { apiRequest, getStoredUser, isLoggedIn, logout } from "./lib/api.js";
import Home from "./pages/Home";
import NewsletterCardDetail from "./pages/NewsletterCardDetail";

const AboutUs = lazy(() => import("./pages/AboutUs"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const Newsletter = lazy(() => import("./pages/Newsletter"));
const NewsletterDetail = lazy(() => import("./pages/NewsletterDetail"));
const Caads = lazy(() => import("./pages/Caads"));
const FacultyDev = lazy(() => import("./pages/FacultyDev"));
const IndustrialVisit = lazy(() => import("./pages/IndustrialVisit"));
const ServiceLearning = lazy(() => import("./pages/ServiceLearning"));
const FacultyDetail = lazy(() => import("./pages/FacultyDetail"));
const Login = lazy(() => import("./pages/Login"));
const AcceptInvite = lazy(() => import("./pages/AcceptInvite"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const DepartmentEvents = lazy(() => import("./pages/DepartmentEvents"));
const EventDetail = lazy(() => import("./pages/EventDetail"));
const ALLOWED_ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function ProtectedAdminRoute({ children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      const storedUser = getStoredUser();
      if (
        !isLoggedIn() ||
        !storedUser ||
        !ALLOWED_ADMIN_ROLES.has(storedUser.role)
      ) {
        logout();
        if (!cancelled) setStatus("denied");
        return;
      }

      try {
        const data = await apiRequest("/api/auth/me");
        if (!data?.user || !ALLOWED_ADMIN_ROLES.has(data.user.role)) {
          logout();
          if (!cancelled) setStatus("denied");
          return;
        }
        if (!cancelled) setStatus("allowed");
      } catch {
        logout();
        if (!cancelled) setStatus("denied");
      }
    }

    verifySession();
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "checking") {
    return null;
  }

  if (status === "denied") {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      <Suspense
        fallback={<div style={{ minHeight: "100vh", background: "#000" }} />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <Home />
                </PageTransition>
              }
            />
            <Route
              path="/about"
              element={
                <PageTransition>
                  <AboutUs />
                </PageTransition>
              }
            />
            <Route
              path="/contact"
              element={
                <PageTransition>
                  <ContactUs />
                </PageTransition>
              }
            />
            <Route
              path="/newsletter"
              element={
                <PageTransition>
                  <Newsletter />
                </PageTransition>
              }
            />
            <Route
              path="/newsletter/:slug"
              element={
                <PageTransition>
                  <NewsletterDetail />
                </PageTransition>
              }
            />
            <Route
              path="/caads"
              element={
                <PageTransition>
                  <Caads />
                </PageTransition>
              }
            />
            <Route
              path="/faculty-dev"
              element={
                <PageTransition>
                  <FacultyDev />
                </PageTransition>
              }
            />
            <Route
              path="/industrial-visit"
              element={
                <PageTransition>
                  <IndustrialVisit />
                </PageTransition>
              }
            />
            <Route
              path="/service-learning"
              element={
                <PageTransition>
                  <ServiceLearning />
                </PageTransition>
              }
            />
            <Route
              path="/faculty"
              element={
                <PageTransition>
                  <FacultyDetail />
                </PageTransition>
              }
            />
            <Route
              path="/department-events"
              element={
                <PageTransition>
                  <DepartmentEvents />
                </PageTransition>
              }
            />
            <Route
              path="/event/:id"
              element={
                <PageTransition>
                  <EventDetail />
                </PageTransition>
              }
            />
            <Route
              path="/event:id"
              element={
                <PageTransition>
                  <EventDetail />
                </PageTransition>
              }
            />

            {/* Private Admin Auth + Protected Dashboard */}
            <Route
              path="/login"
              element={
                <PageTransition>
                  <Login />
                </PageTransition>
              }
            />
            <Route path="/register" element={<Navigate to="/" replace />} />
            <Route
              path="/accept-invite"
              element={
                <PageTransition>
                  <AcceptInvite />
                </PageTransition>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedAdminRoute>
                  <PageTransition>
                    <Dashboard />
                  </PageTransition>
                </ProtectedAdminRoute>
              }
            />

            {/* Fallback for unmatched paths */}
            <Route path="*" element={<Navigate to="/" replace />} />

            <Route path="/newsletter" element={<Newsletter />} />
            <Route
              path="/newsletter/:slug"
              element={<NewsletterCardDetail />}
            />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </MotionConfig>
  );
}

export default App;
