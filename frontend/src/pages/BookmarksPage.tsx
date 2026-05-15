import { useEffect, useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bookmark, Search, Sparkles, ArrowRight, BookOpen } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import api from '@/api/axios'
import QuoteCard from '@/components/quote/QuoteCard'
import type { Quote, PaginatedResponse } from '@/types'

export default function BookmarksPage() {
  const { isAuthenticated, isLoading } = useAuthStore()
  const navigate = useNavigate()

  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  const observer = useRef<IntersectionObserver | null>(null)
  const lastQuoteRef = useCallback((node: HTMLDivElement | null) => {
    if (loadingMore) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMore()
      }
    }, { threshold: 0.1 })
    if (node) observer.current.observe(node)
  }, [loadingMore, hasMore])

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login')
      return
    }

    if (isAuthenticated) {
      fetchBookmarks()
    }
  }, [isAuthenticated, isLoading, navigate])

  const fetchBookmarks = async () => {
    setLoading(true)
    try {
      const { data } = await api.get<PaginatedResponse<Quote>>('/bookmarks', { params: { page: 1 } })
      setQuotes(data.data)
      setHasMore(data.meta.current_page < data.meta.last_page)
      setPage(1)
    } catch (error) {
      console.error('Failed to fetch bookmarks:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadMore = async () => {
    if (!hasMore || loadingMore) return
    setLoadingMore(true)
    try {
      const next = page + 1
      const { data } = await api.get<PaginatedResponse<Quote>>('/bookmarks', { params: { page: next } })
      setQuotes(prev => [...prev, ...data.data])
      setPage(next)
      setHasMore(data.meta.current_page < data.meta.last_page)
    } catch (error) {
      console.error('Failed to load more:', error)
    } finally {
      setLoadingMore(false)
    }
  }

  const handleBookmarkUpdate = (quoteId: number, isBookmarked: boolean) => {
    if (!isBookmarked) {
      setQuotes(prev => prev.filter(q => q.id !== quoteId))
    }
  }

  // Loading state with glassmorphism
  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500/20 dark:bg-indigo-600/30 rounded-full blur-[60px]" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-3 border-indigo-500/30 border-t-indigo-600 dark:border-indigo-400/30 dark:border-t-indigo-500 rounded-full"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">

      {/* Background subtle glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-indigo-400/8 dark:bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-0 w-[400px] h-[400px] bg-cyan-400/6 dark:bg-cyan-500/8 rounded-full blur-[90px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

        {/* Header Section with Glassmorphism */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 md:mb-12"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 dark:from-indigo-500 dark:to-cyan-600 shadow-lg">
                <Bookmark className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  Koleksi Tersimpan
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {quotes.length} quote {quotes.length !== 1 ? 'tersimpan' : 'tersimpan'}
                </p>
              </div>
            </div>

            {/* Explore Button */}
            <Link
              to="/"
              className="group flex items-center gap-2 px-5 py-2.5 bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-white/50 dark:border-white/10 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10 transition-all hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Jelajahi Quote Lain
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </motion.div>

        {/* Content */}
        {quotes.length > 0 ? (
          <>
            <div className="grid gap-6 md:gap-7 grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
              {quotes.map((quote, index) => {
                const isLast = index === quotes.length - 1
                return (
                  <motion.div
                    key={quote.id}
                    ref={isLast ? lastQuoteRef : null}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.05, 0.5), duration: 0.4 }}
                  >
                    <QuoteCard
                      quote={quote}
                      onVoteUpdate={() => { }}
                      onBookmarkUpdate={handleBookmarkUpdate}
                    />
                  </motion.div>
                )
              })}
            </div>

            {/* Loading More Indicator */}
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
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full"
                    />
                    <span className="text-sm text-slate-600 dark:text-slate-300">Memuat lebih banyak...</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* End of content message */}
            {!hasMore && quotes.length > 6 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8 mt-4"
              >
                <p className="text-sm text-slate-400 dark:text-slate-500">
                  ✨ Kamu sudah melihat semua koleksi tersimpan ✨
                </p>
              </motion.div>
            )}
          </>
        ) : (
          // Empty State with Glassmorphism
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative mt-12 md:mt-20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/8 to-cyan-500/10 dark:from-indigo-500/15 dark:via-purple-500/10 dark:to-cyan-500/15 rounded-3xl blur-3xl" />

            <div className="relative bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-3xl border border-white/50 dark:border-white/10 p-12 md:p-16 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-50 dark:from-indigo-500/20 dark:to-indigo-600/10 flex items-center justify-center">
                <Bookmark className="w-10 h-10 text-indigo-500 dark:text-indigo-400" />
              </div>

              <h2 className="text-2xl font-display font-bold text-slate-800 dark:text-white mb-2">
                Belum ada quote tersimpan
              </h2>
              <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-8">
                Simpan quote favoritmu dengan mengklik ikon bookmark pada setiap quote yang kamu sukai.
              </p>

              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 dark:from-indigo-500 dark:to-cyan-600 text-white rounded-xl font-medium hover:shadow-[0_8px_20px_rgba(79,70,229,0.3)] transition-all hover:-translate-y-0.5"
              >
                <BookOpen className="w-4 h-4" />
                Jelajahi Quote Sekarang
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}