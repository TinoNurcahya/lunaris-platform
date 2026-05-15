import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  User,
  ShieldAlert,
  Bookmark,
  LogOut,
  Moon,
  Sun,
  Trophy,
  Bell,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import SearchBar from "@/components/common/SearchBar";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export default function MobileNav({
  isOpen,
  onClose,
  onLogout,
}: MobileNavProps) {
  const { user, isAuthenticated } = useAuthStore();
  const { isDark, toggle } = useThemeStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="md:hidden overflow-hidden border-t border-slate-200/50 dark:border-white/10"
        >
          <div className="py-4 space-y-4">
            <SearchBar
              placeholder="Cari quote..."
              inputClassName="py-3 rounded-xl"
              onSearch={onClose}
            />

            <div className="flex flex-col gap-2">
              {/* Toggle tema */}
              <button
                onClick={() => {
                  toggle();
                  // optional: onClose if you want menu to close after toggle
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700 dark:text-slate-200" />
                )}
                <span className="text-sm">
                  {isDark ? "Mode Terang" : "Mode Gelap"}
                </span>
              </button>

              {/* Leaderboard */}
              <Link
                to="/leaderboard"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
              >
                <Trophy className="w-4 h-4 text-amber-500" />
                <span className="text-sm">Leaderboard</span>
              </Link>

              {/* Notifikasi - hanya untuk user yang login */}
              {isAuthenticated && (
                <Link
                  to="/notifications" // Tautan ini sekarang akan berfungsi!
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  <span className="text-sm">Notifikasi</span>
                </Link>
              )}

              {/* Menu untuk user sudah login */}
              {isAuthenticated ? (
                <>
                  <Link
                    to="/create"
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
                  >
                    <Plus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-sm">Buat Quote</span>
                  </Link>
                  <Link
                    to={`/user/${user?.id}`}
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span className="text-sm">Profil</span>
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={onClose}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors text-indigo-600 dark:text-indigo-400"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span className="text-sm">Admin Panel</span>
                    </Link>
                  )}
                  <Link
                    to="/bookmarks"
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span className="text-sm">Bookmark</span>
                  </Link>
                  <button
                    onClick={() => {
                      onLogout();
                      onClose();
                    }}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-slate-100/50 dark:hover:bg-white/5 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Logout</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/login"
                    onClick={onClose}
                    className="px-4 py-3 text-center text-sm bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 rounded-xl hover:bg-white/60 dark:hover:bg-white/10 transition-colors"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/register"
                    onClick={onClose}
                    className="px-4 py-3 text-center text-sm bg-gradient-to-r from-indigo-600 to-indigo-500 dark:from-indigo-500 dark:to-cyan-600 text-white rounded-xl"
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
