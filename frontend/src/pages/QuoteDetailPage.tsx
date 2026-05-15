import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  ChevronRight,
  Hash,
  MessageCircle,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { quotesApi } from "@/api/quotes";
import QuoteCard from "@/components/quote/QuoteCard";
import QuoteDetail from "@/components/quote/QuoteDetail";
import SkeletonQuoteCard from "@/components/ui/SkeletonQuoteCard";
import CommentSection from "@/components/comment/CommentSection";
import type { Quote } from "@/types";

export default function QuoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const quoteId = Number(id);

  // Fetch Quote
  const {
    data: quote,
    isLoading: isLoadingQuote,
    error: quoteError,
  } = useQuery({
    queryKey: ["quote", quoteId],
    queryFn: async () => {
      const res = await quotesApi.show(quoteId);
      return res.data.data;
    },
    enabled: !!quoteId,
    retry: 1,
  });

  // Fetch Related Quotes

  const { data: relatedQuotes, isLoading: isLoadingRelated } = useQuery({
    queryKey: ["related-quotes", quoteId, quote?.category?.slug],
    queryFn: async () => {
      if (!quote) return [];
      try {
        // Gunakan 'category' dengan slug, BUKAN 'category_id'
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const params: any = {
          per_page: 5,
        };

        // Kirim slug jika ada
        if (quote.category?.slug) {
          params.category = quote.category.slug;
        }

        const res = await quotesApi.list(params);
        // Filter out current quote
        const filtered = (res.data.data || [])
          .filter((q: Quote) => q.id !== quote.id)
          .slice(0, 3);

        console.log("Filtered related quotes count:", filtered.length);
        return filtered;
      } catch (error) {
        console.error("Failed to fetch related quotes:", error);
        return [];
      }
    },
    enabled: !!quote && !!quote.category?.slug,
  });

  // Loading state
  if (isLoadingQuote) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] py-8">
        <div className="max-w-3xl mx-auto px-4">
          <SkeletonQuoteCard />
        </div>
      </div>
    );
  }

  // Error state
  if (quoteError || !quote) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] flex items-center justify-center px-4">
        <div className="text-center py-12 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-8 max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-display font-semibold text-slate-800 dark:text-white mb-2">
            Quote Tidak Ditemukan
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
            Maaf, quote yang Anda cari tidak tersedia atau telah dihapus.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const hasRelatedQuotes = relatedQuotes && relatedQuotes.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">
      {/* Background Glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-400/8 dark:bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-cyan-400/6 dark:bg-cyan-500/8 rounded-full blur-[90px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-purple-400/5 dark:bg-purple-500/6 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-6 md:space-y-8">
        {/* Header with Back Button and Share */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </motion.div>


        {/* Quote Detail */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <QuoteDetail quote={quote} />
        </motion.div>

        {/* Comments Section */}
        <CommentSection
          quoteId={quoteId}
          commentsCount={quote.comments_count || 0}
        />

        {/* Related Quotes Section */}
        {!isLoadingRelated && hasRelatedQuotes && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="space-y-4"
          >
            {/* Section Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Hash className="w-5 h-5 text-indigo-500" />
                <h2 className="text-base md:text-lg font-display font-semibold text-slate-800 dark:text-white">
                  Quote Terkait
                </h2>
              </div>
              {quote.category?.slug && (
                <Link
                  to={`/search?category=${quote.category.slug}`}
                  className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  Lihat semua
                  <ChevronRight className="w-3 h-3" />
                </Link>
              )}
            </div>

            {/* Related Quotes Grid */}
            <div className="grid gap-5">
              {relatedQuotes?.map((relatedQuote: Quote, index: number) => (
                <motion.div
                  key={relatedQuote.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + index * 0.1 }}
                >
                  <QuoteCard quote={relatedQuote} />
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Loading Related Quotes */}
        {isLoadingRelated && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-white/50 dark:bg-white/10 rounded animate-pulse" />
              <div className="h-5 w-32 bg-white/50 dark:bg-white/10 rounded animate-pulse" />
            </div>
            <div className="grid gap-5">
              {[1, 2].map((i) => (
                <SkeletonQuoteCard key={i} />
              ))}
            </div>
          </motion.div>
        )}

        {/* No Related Quotes Message */}
        {!isLoadingRelated && !hasRelatedQuotes && quote.category && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center py-6 md:py-8 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10"
          >
            <Hash className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto mb-2" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Belum ada quote lain di kategori{" "}
              <span className="font-medium text-indigo-500">
                {quote.category.name}
              </span>
            </p>
            <Link
              to="/"
              className="inline-block mt-3 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Jelajahi quote lainnya
            </Link>
          </motion.div>
        )}

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center pt-4"
        >
          <p className="text-xs text-slate-400 dark:text-slate-500">
            <Sparkles className="w-3 h-3 inline mr-1" />
            Terinspirasi? Bagikan quote ini ke teman-temanmu!
          </p>
        </motion.div>
      </div>
    </div>
  );
}
