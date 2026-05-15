import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Moon,
  Sun,
  Plus,
  Bookmark,
  LogOut,
  User,
  Menu,
  X,
  Bell,
  Trophy,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import UserAvatar from "@/components/common/UserAvatar";
import SearchBar from "@/components/common/SearchBar";
import MobileNav from "@/components/layout/MobileNav";
import NotificationDropdown from "@/components/layout/NotificationDropdown";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import { formatRelativeTime } from "@/lib/utils";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { isDark, toggle } = useThemeStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-2xl border-b border-white/40 dark:border-white/10 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo - Enhanced with gradient and animation */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <motion.span
              className="text-2xl"
              animate={{
                rotate: [0, 8, -8, 0],
                scale: [1, 1.05, 0.95, 1],
              }}
              transition={{ duration: 4, repeat: Infinity, repeatDelay: 6 }}
            >
              🌙
            </motion.span>
            <div className="relative">
              <span className="text-xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                Lunaris
              </span>
              <Sparkles className="absolute -top-1 -right-4 w-3 h-3 text-indigo-500/60 dark:text-indigo-400/60 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>

          {/* Search Bar (Desktop) - Enhanced glassmorphism */}
          <SearchBar className="hidden md:flex items-center flex-1 max-w-md mx-8" />

          {/* Right Actions (Desktop) */}
          <div className="hidden md:flex items-center gap-1.5">
            {/* Theme Toggle with improved animation */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggle}
              className="p-2.5 rounded-full bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/10 transition-all"
              title={isDark ? "Light mode" : "Dark mode"}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </motion.button>

            {isAuthenticated ? (
              <>
                <Link to="/leaderboard">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="p-2.5 rounded-full bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/10 transition-all"
                    title="Leaderboard"
                  >
                    <Trophy className="w-4 h-4 text-amber-500" />
                  </motion.button>
                </Link>

                <Link to="/create">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 dark:from-indigo-500 dark:to-cyan-600 text-white rounded-full text-sm font-medium hover:shadow-[0_4px_12px_rgba(79,70,229,0.3)] transition-all hover:-translate-y-0.5"
                  >
                    <Plus className="w-4 h-4" />
                    Buat Quote
                  </motion.button>
                </Link>

                <Link to="/bookmarks">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="p-2.5 rounded-full bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/10 transition-all"
                    title="Bookmark"
                  >
                    <Bookmark className="w-4 h-4" />
                  </motion.button>
                </Link>

                <NotificationDropdown />

                {/* User Dropdown */}
                <div className="relative group">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 p-1 rounded-full bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/10 transition-all"
                  >
                    <UserAvatar user={user} className="w-8 h-8" />
                  </motion.button>

                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-3 w-52 py-2 bg-white/80 dark:bg-[#0a0f1c]/90 backdrop-blur-2xl rounded-xl border border-white/40 dark:border-white/10 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <Link
                      to={`/user/${user?.id}`}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      Profil
                    </Link>
                    {user?.role === "admin" && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        Admin Panel
                      </Link>
                    )}
                    <Link
                      to="/bookmarks"
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
                    >
                      <Bookmark className="w-4 h-4" />
                      Bookmark
                    </Link>
                    <hr className="my-1 border-slate-200/50 dark:border-white/10" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 rounded-full hover:bg-white/60 dark:hover:bg-white/10 transition-all"
                  >
                    Masuk
                  </motion.button>
                </Link>
                <Link to="/register">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="px-5 py-2.5 text-sm font-medium bg-gradient-to-r from-indigo-600 to-indigo-500 dark:from-indigo-500 dark:to-cyan-600 text-white rounded-full hover:shadow-[0_4px_12px_rgba(79,70,229,0.3)] transition-all hover:-translate-y-0.5"
                  >
                    Daftar
                  </motion.button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="md:hidden p-2 rounded-full bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </motion.button>
        </div>

        <MobileNav
          isOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          onLogout={handleLogout}
        />
      </div>
    </nav>
  );
}
