import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Loader2 } from 'lucide-react'
import UserAvatar from '@/components/common/UserAvatar'
import { useAuthStore } from '@/stores/authStore'

interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>
  isPending: boolean
}

const MAX_COMMENT_LENGTH = 500

export default function CommentForm({ onSubmit, isPending }: CommentFormProps) {
  const { user: currentUser } = useAuthStore()
  const [content, setContent] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || isPending) return
    
    await onSubmit(content.trim())
    setContent("")
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 mb-6">
      <UserAvatar 
        user={currentUser} 
        className="w-10 h-10 shadow-md flex-shrink-0" 
      />
      <div className="flex-1 relative">
        <input
          ref={inputRef}
          value={content}
          onChange={(e) => {
            if (e.target.value.length <= MAX_COMMENT_LENGTH) {
              setContent(e.target.value)
            }
          }}
          placeholder="Tulis komentar..."
          className="w-full px-4 py-2.5 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl focus:outline-none focus:border-indigo-400 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 transition-all pr-24 text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
        />
        {/* Character Counter */}
        <div className="absolute right-12 top-1/2 -translate-y-1/2 text-[10px] font-medium text-slate-400 dark:text-slate-500">
          {content.length}/{MAX_COMMENT_LENGTH}
        </div>
        <motion.button
          whileTap={{ scale: 0.9 }}
          type="submit"
          disabled={isPending || !content.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </motion.button>
      </div>
    </form>
  )
}
