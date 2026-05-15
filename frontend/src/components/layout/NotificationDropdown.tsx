import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@/hooks/useNotifications";
import { formatRelativeTime } from "@/lib/utils";

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { 
    unreadCount, 
    notifications, 
    markAsRead, 
    markAllAsRead 
  } = useNotifications();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="p-2.5 rounded-full bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/10 transition-all relative"
      >
        <Bell className="w-4 h-4 text-slate-700 dark:text-slate-300" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500 text-[10px] font-bold text-white items-center justify-center ring-2 ring-white dark:ring-[#0a0f1c]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          </span>
        )}
      </motion.button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(10px)" }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-0 mt-3 w-80 bg-white/80 dark:bg-[#0a0f1c]/90 backdrop-blur-2xl rounded-2xl overflow-hidden shadow-2xl border border-white/40 dark:border-white/10 z-50 flex flex-col max-h-[80vh]"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-200/50 dark:border-white/10 flex items-center justify-between bg-white/20 dark:bg-white/5">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                Notifikasi
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">
                    {unreadCount} Baru
                  </span>
                )}
              </h3>
              {unreadCount > 0 && (
                <button
                  onClick={() => markAllAsRead()}
                  className="flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold transition-colors"
                >
                  <CheckCheck className="w-3 h-3" />
                  Baca semua
                </button>
              )}
            </div>

            {/* List */}
            <div className="overflow-y-auto max-h-[350px] scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-white/10">
              {notifications.length > 0 ? (
                <div className="flex flex-col">
                  {notifications.map((n) => (
                    <motion.div
                      key={n.id}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      onClick={() => {
                        markAsRead(n.id);
                        if (n.data.quote_id) navigate(`/quote/${n.data.quote_id}`);
                        setIsOpen(false);
                      }}
                      className={`p-4 hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer transition-all border-b border-slate-100 dark:border-white/5 last:border-0 ${
                        !n.read_at
                          ? "bg-indigo-50/40 dark:bg-indigo-500/5 border-l-2 border-l-indigo-500"
                          : ""
                      }`}
                    >
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-snug">
                        {n.data.message}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 font-medium">
                        {formatRelativeTime(n.created_at)}
                      </p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Inbox className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                    Belum ada notifikasi
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                    Kami akan kabari jika ada aktivitas baru.
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-slate-200/50 dark:border-white/10 bg-white/40 dark:bg-[#0a0f1c]/50">
              <button
                onClick={() => {
                  navigate("/notifications");
                  setIsOpen(false);
                }}
                className="w-full text-center text-xs text-slate-500 dark:text-slate-400 font-bold py-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors uppercase tracking-widest"
              >
                Lihat Semua
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
