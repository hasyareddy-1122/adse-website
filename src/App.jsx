import { Suspense, lazy, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { PageTransition } from "./components/MotionPrimitives";
import { apiRequest, getStoredUser, isLoggedIn, logout } from "./lib/api.js";
import Home from "./pages/Home";
import ActivityCategoryDetail from "./pages/ActivityCategoryDetail";
import ScholarlyDetail from "./pages/ScholarlyDetail";
import BestPractices from "./pages/BestPractices.jsx";

const AboutUs = lazy(() => import("./pages/AboutUs"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const Newsletter = lazy(() => import("./pages/Newsletter"));
const NewsletterDetail = lazy(() => import("./pages/NewsletterDetail"));
const Caads = lazy(() => import("./pages/Caads"));
const Placements = lazy(() => import("./pages/Placements"));
const MentorMentee = lazy(() => import("./pages/MentorMentee"));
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

function MiniRobotCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const handleMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (!visible) setVisible(true);
    };
    const handleLeave = () => setVisible(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        transform: `translate3d(${pos.x + 12}px, ${pos.y + 12}px, 0)`,
        pointerEvents: "none",
        zIndex: 99999,
        transition: "transform 0.06s ease-out",
        filter: "drop-shadow(0 4px 8px rgba(7, 25, 54, 0.35))",
      }}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <line
          x1="32"
          y1="6"
          x2="32"
          y2="16"
          stroke="#0077cc"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="5" r="4" fill="#fbbf24" />
        <rect
          x="14"
          y="16"
          width="36"
          height="26"
          rx="10"
          fill="#071936"
          stroke="#38bdf8"
          strokeWidth="2.5"
        />
        <rect x="20" y="22" width="24" height="14" rx="6" fill="#0f294a" />
        <circle cx="26" cy="29" r="3.2" fill="#38bdf8" />
        <circle cx="38" cy="29" r="3.2" fill="#38bdf8" />
        <rect x="8" y="24" width="5" height="10" rx="2.5" fill="#0077cc" />
        <rect x="51" y="24" width="5" height="10" rx="2.5" fill="#0077cc" />
        <rect
          x="21"
          y="44"
          width="22"
          height="12"
          rx="6"
          fill="#071936"
          stroke="#38bdf8"
          strokeWidth="2"
        />
        <circle cx="32" cy="50" r="2.5" fill="#fbbf24" />
      </svg>
    </div>
  );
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
      <MiniRobotCursor />
      <Suspense
        fallback={
          <div style={{ minHeight: "100vh", background: "#f8f9fb" }} />
        }>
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
              path="/best-practices"
              element={
                <PageTransition>
                  <BestPractices />
                </PageTransition>
              }
            />
            <Route
              path="/placements"
              element={
                <PageTransition>
                  <Placements />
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
              path="/mentor-mentee"
              element={
                <PageTransition>
                  <MentorMentee />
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
              path="/event/:id"
              element={
                <PageTransition>
                  <EventDetail />
                </PageTransition>
              }
            />

            {/* Scholarly & Cultural Engagements Detail Pages */}
            <Route
              path="/scholarly/:slug"
              element={
                <PageTransition>
                  <ScholarlyDetail />
                </PageTransition>
              }
            />

            {/* Activity Category Pages */}
            <Route
              path="/activities/:slug"
              element={
                <PageTransition>
                  <ActivityCategoryDetail />
                </PageTransition>
              }
            />
            <Route
              path="/workshops-seminars"
              element={
                <PageTransition>
                  <ActivityCategoryDetail fixedSlug="workshops-seminars" />
                </PageTransition>
              }
            />
            <Route
              path="/hackathons"
              element={
                <PageTransition>
                  <ActivityCategoryDetail fixedSlug="hackathons" />
                </PageTransition>
              }
            />
            <Route
              path="/clubs"
              element={
                <PageTransition>
                  <ActivityCategoryDetail fixedSlug="clubs" />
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
          </Routes>
        </AnimatePresence>
      </Suspense>
    </MotionConfig>
  );
}

export default App;
