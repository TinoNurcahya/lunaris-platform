import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  fullPage?: boolean
}

const sizes = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-3',
  lg: 'w-12 h-12 border-3',
  xl: 'w-16 h-16 border-4'
}

export default function LoadingSpinner({ 
  size = 'md', 
  className,
  fullPage = false 
}: LoadingSpinnerProps) {
  const spinner = (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className={cn(
        "rounded-full border-indigo-500/30 border-t-indigo-600 dark:border-indigo-400/30 dark:border-t-indigo-500",
        sizes[size],
        className
      )}
    />
  )

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-white/80 dark:bg-[#030712]/80 backdrop-blur-sm">
        {spinner}
        <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
          Memuat keajaiban...
        </p>
      </div>
    )
  }

  return spinner
}
