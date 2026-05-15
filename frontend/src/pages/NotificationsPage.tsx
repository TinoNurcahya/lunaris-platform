import { useEffect, useState } from 'react';
import { Bell, Sparkles } from 'lucide-react';
import { notificationsApi, type AppNotification } from '@/api/notifications';
import { formatRelativeTime } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, [page]);

  const fetchNotifications = async () => {
    if (page === 1) setLoading(true);
    else setLoadingMore(true);

    try {
      const { data } = await notificationsApi.list(page);
      if (page === 1) {
        setNotifications(data.data);
      } else {
        setNotifications((prev) => [...prev, ...data.data]);
      }
      setHasMore(data.meta.current_page < data.meta.last_page);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      setPage((prev) => prev + 1);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 pt-24 md:pt-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-500 shadow-lg shadow-indigo-500/20">
            <Bell className="w-5 h-5 text-white" />
          </div>
          Notifikasi
        </h1>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 w-full animate-pulse bg-white/40 dark:bg-white/5 rounded-xl border border-white/50 dark:border-white/10" />
          ))}
        </div>
      )}

      {!loading && notifications.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10"
        >
          <Bell className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">Belum ada notifikasi.</p>
        </motion.div>
      )}

      {!loading && notifications.length > 0 && (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {notifications.map((notif, i) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i < 10 ? i * 0.05 : 0 }}
                className={`p-4 rounded-xl border shadow-sm transition-all ${
                  !notif.read_at
                    ? 'bg-indigo-50/80 dark:bg-indigo-500/10 border-indigo-200/50 dark:border-indigo-500/20'
                    : 'bg-white/60 dark:bg-[#0a0f1c]/60 border-white/50 dark:border-white/10'
                }`}
              >
                <p className="text-slate-700 dark:text-slate-200 text-sm leading-relaxed">{notif.data.message}</p>
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 mt-2">{formatRelativeTime(notif.created_at)}</p>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center pt-6">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="relative group px-8 py-3 bg-white dark:bg-white/5 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-300 disabled:opacity-50"
              >
                {loadingMore ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    <span>Memuat...</span>
                  </div>
                ) : (
                  "Lihat Lebih Lama"
                )}
              </button>
            </div>
          )}

          {!hasMore && notifications.length > 10 && (
            <div className="text-center py-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/10">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Kamu sudah melihat semua notifikasi
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}