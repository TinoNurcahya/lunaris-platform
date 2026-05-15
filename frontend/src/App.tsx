import { lazy, Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { Toaster } from "sonner";
import api from "@/api/axios";

// Lazy Load Pages
const HomePage = lazy(() => import("@/pages/HomePage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/ForgotPasswordPage"));
const CreateQuotePage = lazy(() => import("@/pages/CreateQuotePage"));
const QuoteDetailPage = lazy(() => import("@/pages/QuoteDetailPage"));
const SearchPage = lazy(() => import("@/pages/SearchPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const BookmarksPage = lazy(() => import("@/pages/BookmarksPage"));
const LeaderboardPage = lazy(() => import("@/pages/LeaderboardPage"));
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const CategoriesPage = lazy(() => import("@/pages/CategoriesPage"));
const FollowListPage = lazy(() => import("@/pages/FollowListPage")); // ← SATU FILE UNTUK KEDUA
const EditQuotePage = lazy(() => import("@/pages/EditQuotePage"));

import "./index.css";
import NotificationsPage from "./pages/NotificationsPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

// Page transition wrapper
function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

function AppContent() {
  const { initialize, isLoading: authLoading } = useAuthStore();
  const { isDark, toggle } = useThemeStore();
  const location = useLocation();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  useEffect(() => {
    const stored = localStorage.getItem("theme-storage");
    let shouldBeDark = false;

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        shouldBeDark = parsed.state?.isDark ?? false;
      } catch {
        shouldBeDark = window.matchMedia(
          "(prefers-color-scheme: dark)",
        ).matches;
      }
    } else {
      shouldBeDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }

    if (shouldBeDark !== isDark) {
      toggle();
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("auth-storage");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const token = parsed.state?.token;
        if (token && !api.defaults.headers.common["Authorization"]) {
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }
      } catch (error) {
        console.error("Failed to restore axios headers:", error);
      }
    }
  }, []);

  if (authLoading) {
    return <LoadingSpinner fullPage />;
  }

  const hideNavbarPaths = ["/login", "/register", "/forgot-password"];
  const shouldHideNavbar = hideNavbarPaths.includes(location.pathname);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-500">
      <Toaster
        position="top-center"
        richColors
        toastOptions={{
          style: {
            background: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            borderRadius: "12px",
          },
          className:
            "dark:bg-[#0a0f1c]/90 dark:border-white/10 dark:text-white",
        }}
      />

      {!shouldHideNavbar && <Navbar />}

      <main className={shouldHideNavbar ? "" : "relative"}>
        <Suspense
          fallback={
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="relative">
                <div className="absolute inset-0 bg-indigo-500/20 dark:bg-indigo-600/30 rounded-full blur-[60px]" />
                <div className="relative flex flex-col items-center gap-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-12 h-12 border-3 border-indigo-500/30 border-t-indigo-600 dark:border-indigo-400/30 dark:border-t-indigo-500 rounded-full"
                  />
                  <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">
                    Memuat Lunaris...
                  </p>
                </div>
              </div>
            </div>
          }
        >
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <PageTransition>
                    <HomePage />
                  </PageTransition>
                }
              />
              <Route
                path="/login"
                element={
                  <PageTransition>
                    <LoginPage />
                  </PageTransition>
                }
              />
              <Route
                path="/register"
                element={
                  <PageTransition>
                    <RegisterPage />
                  </PageTransition>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PageTransition>
                    <ForgotPasswordPage />
                  </PageTransition>
                }
              />
              <Route
                path="/create"
                element={
                  <PageTransition>
                    <CreateQuotePage />
                  </PageTransition>
                }
              />
              <Route
                path="/quote/:id"
                element={
                  <PageTransition>
                    <QuoteDetailPage />
                  </PageTransition>
                }
              />
              <Route
                path="/quote/:id/edit"
                element={
                  <PageTransition>
                    <EditQuotePage />
                  </PageTransition>
                }
              />
              <Route
                path="/search"
                element={
                  <PageTransition>
                    <SearchPage />
                  </PageTransition>
                }
              />
              <Route
                path="/user/:id"
                element={
                  <PageTransition>
                    <ProfilePage />
                  </PageTransition>
                }
              />

              {/* Followers & Following Routes - SATU FILE */}
              <Route
                path="/user/:id/followers"
                element={
                  <PageTransition>
                    <FollowListPage />
                  </PageTransition>
                }
              />
              <Route
                path="/user/:id/following"
                element={
                  <PageTransition>
                    <FollowListPage />
                  </PageTransition>
                }
              />

              <Route
                path="/bookmarks"
                element={
                  <PageTransition>
                    <BookmarksPage />
                  </PageTransition>
                }
              />
              <Route
                path="/leaderboard"
                element={
                  <PageTransition>
                    <LeaderboardPage />
                  </PageTransition>
                }
              />
              <Route
                path="/admin"
                element={
                  <PageTransition>
                    <AdminDashboard />
                  </PageTransition>
                }
              />
              <Route
                path="/categories"
                element={
                  <PageTransition>
                    <CategoriesPage />
                  </PageTransition>
                }
              />
              <Route
                path="/notifications"
                element={
                  <PageTransition>
                    <NotificationsPage />
                  </PageTransition>
                }
              />
              <Route
                path="*"
                element={
                  <PageTransition>
                    <NotFoundPage />
                  </PageTransition>
                }
              />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>

      {!shouldHideNavbar && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <Router>
          <AppContent />
        </Router>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
