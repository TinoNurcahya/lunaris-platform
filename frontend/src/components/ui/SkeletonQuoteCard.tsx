
export default function SkeletonQuoteCard() {
  return (
    <div className="glass-card p-6 animate-pulse">
      {/* Category badge skeleton */}
      <div className="w-24 h-6 bg-secondary/50 rounded-full mb-6"></div>
      
      {/* Content skeleton */}
      <div className="space-y-3 mb-8">
        <div className="h-5 bg-secondary/50 rounded w-full"></div>
        <div className="h-5 bg-secondary/50 rounded w-11/12"></div>
        <div className="h-5 bg-secondary/50 rounded w-4/5"></div>
      </div>
      
      {/* User info skeleton */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-secondary/50"></div>
        <div className="space-y-2">
          <div className="h-4 bg-secondary/50 rounded w-24"></div>
          <div className="h-3 bg-secondary/50 rounded w-16"></div>
        </div>
      </div>

      {/* Actions skeleton */}
      <div className="pt-4 border-t border-border/50 flex justify-between items-center">
        <div className="flex gap-4">
          <div className="w-16 h-8 bg-secondary/50 rounded-full"></div>
          <div className="w-16 h-8 bg-secondary/50 rounded-full"></div>
          <div className="w-16 h-8 bg-secondary/50 rounded-full"></div>
        </div>
        <div className="flex gap-2">
          <div className="w-8 h-8 rounded-full bg-secondary/50"></div>
          <div className="w-8 h-8 rounded-full bg-secondary/50"></div>
        </div>
      </div>
    </div>
  )
}
