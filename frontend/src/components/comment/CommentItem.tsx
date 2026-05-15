import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Trash2, Loader2 } from 'lucide-react'
import UserAvatar from '@/components/common/UserAvatar'
import { formatRelativeTime } from '@/lib/utils'
import type { Comment } from '@/types'

interface CommentItemProps {
  comment: Comment
  index: number
  isDeleting: boolean
  onDelete: (id: number) => void
}

export default function CommentItem({ comment, index, isDeleting, onDelete }: CommentItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }}
      className="flex gap-3 group comment-item"
    >
      <Link to={`/user/${comment.user?.id}`} className="flex-shrink-0">
        <UserAvatar 
          user={comment.user} 
          className="w-10 h-10 shadow-md hover:scale-105 transition-transform" 
        />
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to={`/user/${comment.user?.id}`}
            className="text-sm font-semibold text-slate-800 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            {comment.user?.name || "Pengguna"}
          </Link>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            {formatRelativeTime(comment.created_at)}
          </span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed break-words">
          {comment.content}
        </p>
      </div>

      {comment.is_owner && (
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => onDelete(comment.id)}
          disabled={isDeleting}
          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all disabled:opacity-50"
          title="Hapus komentar"
        >
          {isDeleting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
        </motion.button>
      )}
    </motion.div>
  )
}
