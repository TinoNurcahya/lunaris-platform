import { AnimatePresence } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import CommentItem from './CommentItem'
import type { Comment } from '@/types'

interface CommentListProps {
  comments: Comment[]
  isLoading: boolean
  deletingId: number | null
  onDelete: (id: number) => void
  onRetry: () => void
  error: unknown
  isAuthenticated: boolean
  onFocusInput?: () => void
}

export default function CommentList({ 
  comments, 
  isLoading, 
  deletingId, 
  onDelete, 
  onRetry, 
  error,
  isAuthenticated,
  onFocusInput
}: CommentListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4 md:space-y-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="w-10 h-10 rounded-full bg-white/50 dark:bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-white/50 dark:bg-white/10 rounded w-24" />
              <div className="h-4 bg-white/50 dark:bg-white/10 rounded w-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-red-500">Gagal memuat komentar</p>
        <button
          onClick={onRetry}
          className="mt-2 text-xs text-indigo-500 hover:underline"
        >
          Coba lagi
        </button>
      </div>
    )
  }

  if (!comments || comments.length === 0) {
    return (
      <div className="text-center py-10 md:py-12">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-50 dark:from-indigo-500/20 dark:to-indigo-600/10 flex items-center justify-center mx-auto mb-3">
          <MessageCircle className="w-8 h-8 text-indigo-400 dark:text-indigo-500" />
        </div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Belum ada komentar.
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          Jadilah yang pertama berbagi pendapat!
        </p>
        {isAuthenticated && (
          <button
            onClick={onFocusInput}
            className="mt-3 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Tulis komentar sekarang →
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4 md:space-y-5">
      <AnimatePresence mode="popLayout">
        {comments.map((comment, index) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            index={index}
            isDeleting={deletingId === comment.id}
            onDelete={onDelete}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
