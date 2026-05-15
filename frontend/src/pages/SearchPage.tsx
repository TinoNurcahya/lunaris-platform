import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  Clock,
  Flame,
  Hash,
  LayoutGrid,
} from "lucide-react";
import { quotesApi } from "@/api/quotes";
import QuoteCard from "@/components/quote/QuoteCard";
import SkeletonQuoteCard from "@/components/ui/SkeletonQuoteCard";
import type { Quote } from "@/types";

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const tag = params.get("tag") || "";

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [sort, setSort] = useState<"latest" | "top">("latest");
  const [showFilters, setShowFilters] = useState(false);

  // State lokal untuk form pencarian di halaman ini
  const [searchInput, setSearchInput] = useState(q);

  // Sinkronisasi input lokal dengan URL parameters
  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [q, category, tag, sort]);

  useEffect(() => {
    const search = async () => {
      if (page === 1) setLoading(true);
      else setLoadingMore(true);

      try {
        const { data } = await quotesApi.list({
          q: q || undefined,
          category: category || undefined,
          tag: tag || undefined,
          sort,
          page,
        });

        if (page === 1) {
          setQuotes(data.data);
        } else {
          setQuotes((prev) => [...prev, ...data.data]);
        }

        // Check if there are more pages
        setHasMore(data.meta.current_page < data.meta.last_page);
      } catch (error) {
        console.error("Search failed:", error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    };
    search();
  }, [q, category, tag, sort, page]);

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      setPage((prev) => prev + 1);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newParams = new URLSearchParams(params);
    if (searchInput.trim()) {
      newParams.set("q", searchInput.trim());
    } else {
      newParams.delete("q");
    }
    setParams(newParams);
  };

  const clearFilters = () => {
    setParams({});
    setSearchInput("");
  };

  const getTitle = () => {
    if (q) return `Hasil pencarian: "${q}"`;
    if (category) return `Kategori: ${category}`;
    if (tag) return `Tag: #${tag}`;
    return "Jelajahi Quote";
  };

  const getIcon = () => {
    if (q) return <Search className="w-5 h-5" />;
    if (category) return <LayoutGrid className="w-5 h-5" />;
    if (tag) return <Hash className="w-5 h-5" />;
    return <Sparkles className="w-5 h-5" />;
  };

  const getSubtitle = () => {
    if (q) return `Menampilkan ${quotes.length} quote yang mengandung "${q}"`;
    if (category)
      return `Menampilkan ${quotes.length} quote dalam kategori ${category}`;
    if (tag) return `Menampilkan ${quotes.length} quote dengan tag #${tag}`;
    return `Menampilkan ${quotes.length} quote terbaru`;
  };

  const hasActiveFilters = q || category || tag;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">
      {/* Background Glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-400/8 dark:bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-cyan-400/6 dark:bg-cyan-500/8 rounded-full blur-[90px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header & Controls Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          {/* Baris Atas: Judul & Toggle Filter (Mobile) */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg">
                {getIcon()}
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  {getTitle()}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {getSubtitle()}
                </p>
              </div>
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-white/40 dark:bg-white/5 backdrop-blur-sm rounded-xl border border-white/50 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-sm font-medium">Filter & Cari</span>
            </button>
          </div>

          {/* Baris Kontrol: Form Pencarian, Urutan, & Hapus Filter */}
          <div
            className={`flex-col md:flex-row items-stretch md:items-center gap-3 pt-2 md:pt-0 ${showFilters ? "flex" : "hidden md:flex"}`}
          >
            {/* Search Input Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex-1 flex items-center gap-2 px-3 py-2.5 bg-white/40 dark:bg-white/5 backdrop-blur-sm rounded-xl border border-white/50 dark:border-white/10 focus-within:border-indigo-400 dark:focus-within:border-indigo-500/50 transition-colors"
            >
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari quote..."
                className="w-full bg-transparent border-none text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    const newParams = new URLSearchParams(params);
                    newParams.delete("q");
                    setParams(newParams);
                  }}
                  className="p-1 hover:bg-slate-200 dark:hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-3 h-3 text-slate-500" />
                </button>
              )}
            </form>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 px-3 py-2.5 bg-white/40 dark:bg-white/5 backdrop-blur-sm rounded-xl border border-white/50 dark:border-white/10">
              {sort === "latest" ? (
                <Clock className="w-4 h-4 text-indigo-500 flex-shrink-0" />
              ) : (
                <Flame className="w-4 h-4 text-orange-500 flex-shrink-0" />
              )}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as "latest" | "top")}
                className="bg-transparent border-none text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer w-full md:w-auto dark:[&>option]:bg-[#0a0f1c]"
              >
                <option value="latest">Terbaru</option>
                <option value="top">Terbaik</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-100 dark:border-rose-500/20 text-sm font-medium hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all"
              >
                <X className="w-4 h-4" />
                Hapus Filter
              </button>
            )}
          </div>

          {/* Active Filters Badges */}
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 pt-2"
            >
              {q && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 rounded-full text-sm border border-indigo-200 dark:border-indigo-500/30">
                  <Search className="w-3 h-3" />"{q}"
                  <button
                    onClick={() => {
                      const newParams = new URLSearchParams(params);
                      newParams.delete("q");
                      setParams(newParams);
                    }}
                    className="ml-1 hover:bg-indigo-200 dark:hover:bg-indigo-500/40 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {category && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded-full text-sm border border-emerald-200 dark:border-emerald-500/30">
                  <LayoutGrid className="w-3 h-3" />
                  Kategori: {category}
                  <button
                    onClick={() => {
                      const newParams = new URLSearchParams(params);
                      newParams.delete("category");
                      setParams(newParams);
                    }}
                    className="ml-1 hover:bg-emerald-200 dark:hover:bg-emerald-500/40 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {tag && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 rounded-full text-sm border border-amber-200 dark:border-amber-500/30">
                  <Hash className="w-3 h-3" />
                  Tag: {tag}
                  <button
                    onClick={() => {
                      const newParams = new URLSearchParams(params);
                      newParams.delete("tag");
                      setParams(newParams);
                    }}
                    className="ml-1 hover:bg-amber-200 dark:hover:bg-amber-500/40 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-6 md:grid-cols-2"
            >
              {[1, 2, 3, 4].map((i) => (
                <SkeletonQuoteCard key={i} />
              ))}
            </motion.div>
          ) : quotes.length > 0 ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid gap-6 md:grid-cols-2"
            >
              {quotes.map((quote, i) => (
                <motion.div
                  key={quote.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.05, 0.5) }}
                >
                  <QuoteCard quote={quote} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center py-20 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10"
            >
              <div className="w-20 h-20 rounded-full bg-white/50 dark:bg-white/5 flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="text-lg font-display font-semibold text-slate-800 dark:text-white mb-2">
                Tidak ada quote ditemukan
              </h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {q && `Tidak ada quote yang mengandung "${q}". `}
                {category && `Tidak ada quote dalam kategori "${category}". `}
                {tag && `Tidak ada quote dengan tag "#${tag}". `}
                {!q && !category && !tag && "Belum ada quote yang tersedia."}
              </p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">
                Coba kata kunci lain atau jelajahi kategori yang berbeda.
              </p>
              <button
                onClick={clearFilters}
                className="inline-block mt-6 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl text-sm font-medium hover:shadow-md transition-all"
              >
                Reset Pencarian
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination / Load More */}
        {hasMore && (
          <div className="flex justify-center pt-8">
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="relative group px-8 py-3 bg-white dark:bg-white/5 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-300 disabled:opacity-50"
            >
              <div className="absolute inset-0 bg-indigo-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              {loadingMore ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <span>Memuat...</span>
                </div>
              ) : (
                "Muat Lebih Banyak"
              )}
            </button>
          </div>
        )}

        {!hasMore && !loading && quotes.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-10"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/10">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Kamu sudah melihat semua quote yang tersedia
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
