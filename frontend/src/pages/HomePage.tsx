import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import {
  Sparkles,
  Shuffle,
  ChevronRight,
  Music,
  Calendar,
  Flame,
  Zap,
} from "lucide-react";
import { quotesApi } from "@/api/quotes";
import { categoriesApi } from "@/api/comments";
import QuoteCard from "@/components/quote/QuoteCard";
import SkeletonQuoteCard from "@/components/ui/SkeletonQuoteCard";
import Sidebar from "@/components/layout/Sidebar";
import type { Quote, Category } from "@/types";

export default function HomePage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [topQuotes, setTopQuotes] = useState<Quote[]>([]);
  const [qotd, setQotd] = useState<Quote | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuthStore();
  const [sort, setSort] = useState<"latest" | "top" | "trending" | "feed">(
    "latest",
  );
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    const next = page + 1;
    try {
      const { data } = await quotesApi.list({ sort, page: next });
      if (data?.data) {
        setQuotes((prev) => [...prev, ...data.data]);
        setPage(next);
        setHasMore(data.meta?.current_page < data.meta?.last_page);
      } else {
        setHasMore(false);
      }
    } catch {
      /* noop */
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, page, sort]);

  const lastQuoteRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loadingMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            loadMore();
          }
        },
        { threshold: 0.1 },
      );
      if (node) observer.current.observe(node);
    },
    [loadingMore, hasMore, loadMore],
  );

  useEffect(() => {
    const load = async () => {
      try {
        const [quotesRes, topRes, qotdRes, catRes] = await Promise.all([
          quotesApi.list({ sort: "latest", page: 1 }),
          quotesApi.topToday(),
          quotesApi.quoteOfDay(),
          categoriesApi.list(),
        ]);
        setQuotes(quotesRes.data?.data || []);
        setTopQuotes(topRes.data?.data || []);
        setQotd(qotdRes.data?.quote || null);
        setCategories(catRes.data?.data || []);
        
        if (quotesRes.data?.meta) {
          setHasMore(
            quotesRes.data.meta.current_page < quotesRes.data.meta.last_page,
          );
        } else {
          setHasMore(false);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const changeSort = async (s: "latest" | "top" | "trending" | "feed") => {
    setSort(s);
    setLoading(true);
    try {
      const { data } = await quotesApi.list({ sort: s, page: 1 });
      if (data?.data) {
        setQuotes(data.data);
        setPage(1);
        setHasMore(data.meta?.current_page < data.meta?.last_page);
      } else {
        setQuotes([]);
        setHasMore(false);
      }
    } catch {
      /* noop */
    } finally {
      setLoading(false);
    }
  };

  if (loading && quotes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500/20 dark:bg-indigo-600/30 rounded-full blur-[60px]" />
          <div className="flex flex-col items-center gap-4 relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-3 border-indigo-500/30 border-t-indigo-600 dark:border-indigo-400/30 dark:border-t-indigo-500 rounded-full"
            />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Memuat inspirasi...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-400/10 dark:bg-indigo-500/15 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-400/8 dark:bg-cyan-500/10 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[50%] rounded-full bg-purple-400/5 dark:bg-purple-500/8 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Hero: Quote of the Day - Premium Glassmorphism */}
        {qotd && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-2xl bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl border border-white/50 dark:border-white/10 shadow-xl"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-cyan-500/10" />
            <div className="relative z-10 p-8 md:p-12">
              <div className="flex items-center gap-2 mb-6">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                  Quote of the Day
                </span>
                <div className="flex-1" />
                <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              </div>

              <blockquote className="text-2xl md:text-3xl lg:text-4xl font-display font-bold leading-relaxed text-slate-800 dark:text-white mb-6 flex flex-wrap gap-x-[0.25em]">
                &ldquo;
                <motion.span
                  variants={{
                    animate: { transition: { staggerChildren: 0.05 } },
                  }}
                  initial="initial"
                  animate="animate"
                  className="inline-flex flex-wrap gap-x-[0.25em]"
                >
                  {qotd.content.split(" ").map((word, i) => (
                    <motion.span
                      key={i}
                      variants={{
                        initial: { opacity: 0, y: 10 },
                        animate: { opacity: 1, y: 0 },
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  ))}
                </motion.span>
                &rdquo;
              </blockquote>

              {qotd.song_title && (
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-4">
                  <Music className="w-4 h-4" />
                  <p className="text-sm">
                    <span className="italic">{qotd.song_title}</span>
                    {qotd.song_artist && <span> — {qotd.song_artist}</span>}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3 mt-4 pt-2 border-t border-white/30 dark:border-white/10">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                  {qotd.user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    {qotd.user?.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Inspirer
                  </p>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* Categories Section - Compact Grid */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-lg md:text-xl font-display font-bold text-slate-800 dark:text-white">
                Jelajahi Kategori
              </h2>
            </div>
            <Link
              to="/categories"
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 transition-colors"
            >
              Lihat semua <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Responsive Grid - 2 kolom di mobile, 3 di tablet, 4 di desktop, 6 di large */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.5) }}
              >
                <Link
                  to={`/search?category=${cat.slug}`}
                  className="block group"
                >
                  <div
                    className="relative overflow-hidden bg-white/40 dark:bg-white/5 backdrop-blur-sm rounded-xl border border-white/50 dark:border-white/10 p-3 text-center transition-all hover:-translate-y-1 hover:shadow-md"
                    style={{ borderColor: `${cat.color}30` }}
                  >
                    {/* Background subtle glow on hover */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300"
                      style={{ backgroundColor: cat.color }}
                    />

                    {/* Icon */}
                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-200">
                      {cat.icon}
                    </div>

                    {/* Name */}
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                      {cat.name}
                    </h3>

                    {/* Count */}
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {cat.quotes_count || 0} quote
                    </p>

                    {/* Colored indicator bar */}
                    <div
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full transition-all duration-300 scale-x-0 group-hover:scale-x-100 origin-left"
                      style={{ backgroundColor: cat.color }}
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Top Quotes Today */}
        {topQuotes.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg md:text-xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" />
                Top Quote Hari Ini
              </h2>
              <Link
                to="/leaderboard"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Lihat semua <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {topQuotes.slice(0, 4).map((q, i) => (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <QuoteCard quote={q} />
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Main Content Layout */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Feed Section */}
          <section className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-lg md:text-xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                {sort === "latest"
                  ? "Quote Terbaru"
                  : sort === "feed"
                    ? "Feed Mengikuti"
                    : sort === "top"
                      ? "Quote Terbaik"
                      : "Trending"}
              </h2>

              {/* Sort Buttons - Responsive */}
              <div className="flex flex-wrap items-center gap-1.5 bg-white/40 dark:bg-white/5 backdrop-blur-sm rounded-full p-1 border border-white/40 dark:border-white/10">
                {(isAuthenticated
                  ? ["latest", "feed", "top", "trending"]
                  : (["latest", "top", "trending"] as const)
                ).map((s) => (
                  <button
                    key={s}
                    onClick={() =>
                      changeSort(s as "latest" | "top" | "trending" | "feed")
                    }
                    className={`px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all whitespace-nowrap ${
                      sort === s
                        ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {s === "latest"
                      ? "Terbaru"
                      : s === "feed"
                        ? "Mengikuti"
                        : s === "top"
                          ? "Terbaik"
                          : "Trending"}
                  </button>
                ))}
              </div>
            </div>

            {/* Quotes Grid */}
            <div className="space-y-6">
              {loading ? (
                <motion.div
                  className="space-y-6"
                  variants={{
                    animate: { transition: { staggerChildren: 0.1 } },
                  }}
                  initial="initial"
                  animate="animate"
                >
                  {Array.from({ length: 3 }).map((_, i) => (
                    <motion.div
                      key={i}
                      variants={{
                        initial: { opacity: 0, y: 10 },
                        animate: { opacity: 1, y: 0 },
                      }}
                    >
                      <SkeletonQuoteCard />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                quotes.map((q, i) => {
                  const isLast = i === quotes.length - 1;
                  return (
                    <motion.div
                      key={q.id}
                      ref={isLast ? lastQuoteRef : null}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.05, 0.5) }}
                    >
                      <QuoteCard quote={q} />
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Loading More */}
            <AnimatePresence>
              {loadingMore && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-center py-8 mt-4"
                >
                  <div className="flex items-center gap-3 px-6 py-3 bg-white/40 dark:bg-white/5 backdrop-blur-sm rounded-full border border-white/50 dark:border-white/10">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      Memuat lebih banyak...
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Empty State */}
            {quotes.length === 0 && !loading && (
              <div className="text-center py-20 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10">
                <Shuffle className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-4" />
                <p className="text-slate-500 dark:text-slate-400">
                  Belum ada quote yang tersedia.
                </p>
                <Link
                  to="/create"
                  className="inline-block mt-4 text-indigo-600 dark:text-indigo-400 hover:underline text-sm"
                >
                  Jadilah yang pertama berbagi inspirasi
                </Link>
              </div>
            )}

            {/* End of Content */}
            {!hasMore && quotes.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  ✨ Kamu sudah melihat semua quote terbaru ✨
                </p>
              </motion.div>
            )}
          </section>

          {/* Sidebar - Sticky */}
          <Sidebar />
        </div>
      </div>
    </div>
  );
}
