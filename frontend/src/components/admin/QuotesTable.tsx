import React from "react";
import { Link } from "react-router-dom";
import {
  Check,
  X,
  Eye,
  Trash2,
  RefreshCw,
  Search,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface Quote {
  id: number;
  content: string;
  status: "pending" | "approved" | "rejected";
  user?: { id: number; name: string };
  category?: { id: number; name: string };
}

interface QuotesTableProps {
  quotes: Quote[];
  loading: boolean;
  error?: string | null;
  search: string;
  setSearch: (value: string) => void;
  filter: string;
  setFilter: (value: string) => void;
  onRefresh: () => void;
  onStatusChange: (id: number, status: "approved" | "rejected") => void;
  onDelete: (id: number) => void;
  loadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
}

export default function QuotesTable({
  quotes,
  loading,
  error,
  search,
  setSearch,
  filter,
  setFilter,
  onRefresh,
  onStatusChange,
  onDelete,
  loadingMore,
  hasMore,
  onLoadMore,
}: QuotesTableProps) {
  // Debug: log status quotes (Bisa dihapus nanti jika sudah aman)
  // console.log('Quotes data:', quotes.map(q => ({ id: q.id, status: q.status })));

  // PERBAIKAN: Logika Filtering & Searching diterapkan di sini
  const safeQuotes = Array.isArray(quotes) ? quotes : [];

  const filteredQuotes = safeQuotes.filter((quote) => {
    // 1. Cek status: Lolos jika filter 'all', string kosong '', atau statusnya sama
    const matchStatus =
      filter === "all" || filter === "" || quote.status === filter;

    // 2. Cek pencarian: Gunakan fallback (|| '') agar tidak crash jika ada data null
    const searchLower = (search || "").toLowerCase();
    const matchSearch =
      (quote.content || "").toLowerCase().includes(searchLower) ||
      (quote.user?.name || "").toLowerCase().includes(searchLower) ||
      (quote.category?.name || "").toLowerCase().includes(searchLower);

    return matchStatus && matchSearch;
  });

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-4 justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-800 dark:text-white">
          Kelola Quotes
        </h1>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari quote atau penulis..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-400"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl text-sm focus:outline-none dark:[&>option]:bg-[#0a0f1c]"
          >
            <option value="all">Semua</option>
            <option value="pending">Menunggu</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
          </select>
          <button
            onClick={onRefresh}
            className="p-2 bg-white/40 dark:bg-white/5 rounded-xl hover:bg-white/60 dark:hover:bg-white/10 transition"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : error ? (
        <div className="text-center py-12 bg-red-500/10 rounded-2xl border border-red-500/20">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-red-500">{error}</p>
          <button
            onClick={onRefresh}
            className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm"
          >
            Coba Lagi
          </button>
        </div>
      ) : filteredQuotes.length > 0 ? (
        <>
          <div className="space-y-4">
            {filteredQuotes.map((quote) => (
              <div
                key={quote.id}
                className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-5 transition-all hover:shadow-md"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          quote.status === "approved"
                            ? "bg-green-500/20 text-green-600"
                            : quote.status === "rejected"
                              ? "bg-red-500/20 text-red-600"
                              : "bg-yellow-500/20 text-yellow-600"
                        }`}
                      >
                        {quote.status === "approved"
                          ? "Disetujui"
                          : quote.status === "rejected"
                            ? "Ditolak"
                            : "Menunggu"}
                      </span>
                      <span className="text-xs text-slate-400">
                        Oleh: {quote.user?.name || "Unknown"}
                      </span>
                    </div>
                    <p className="text-lg font-display text-slate-800 dark:text-white mb-2">
                      "{quote.content}"
                    </p>
                    {quote.category && (
                      <span className="text-xs text-indigo-500 bg-indigo-500/10 px-2 py-1 rounded-md">
                        {quote.category.name}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {quote.status === "pending" && (
                      <>
                        <button
                          onClick={() => onStatusChange(quote.id, "approved")}
                          className="p-2 bg-green-500/20 text-green-600 rounded-lg hover:bg-green-500/30 transition group relative"
                          title="Setujui Quote"
                        >
                          <Check className="w-4 h-4" />
                          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                            Setujui
                          </span>
                        </button>
                        <button
                          onClick={() => onStatusChange(quote.id, "rejected")}
                          className="p-2 bg-red-500/20 text-red-600 rounded-lg hover:bg-red-500/30 transition group relative"
                          title="Tolak Quote"
                        >
                          <X className="w-4 h-4" />
                          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                            Tolak
                          </span>
                        </button>
                      </>
                    )}
                    <Link
                      to={`/quote/${quote.id}`}
                      target="_blank"
                      className="p-2 bg-blue-500/20 text-blue-600 rounded-lg hover:bg-blue-500/30 transition group relative"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                        Lihat
                      </span>
                    </Link>
                    <button
                      onClick={() => onDelete(quote.id)}
                      className="p-2 bg-red-500/20 text-red-600 rounded-lg hover:bg-red-500/30 transition group relative"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                        Hapus
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center pt-6">
              <button
                onClick={onLoadMore}
                disabled={loadingMore}
                className="flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/10 transition-all disabled:opacity-50 shadow-sm"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                    <span>Memuat...</span>
                  </>
                ) : (
                  "Muat Lebih Banyak"
                )}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10">
          <Search className="w-12 h-12 text-slate-400 mx-auto mb-3 opacity-50" />
          <p className="text-slate-500 dark:text-slate-400">
            {search || filter !== "all"
              ? "Tidak ada quote yang cocok dengan pencarian atau filter saat ini."
              : "Belum ada data quote yang masuk."}
          </p>
        </div>
      )}
    </div>
  );
}
