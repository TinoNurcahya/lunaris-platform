import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import type { Category } from '@/types'

interface CategoryBadgeProps {
  category: Category
  className?: string
  showIcon?: boolean
  clickable?: boolean
}

export default function CategoryBadge({ 
  category, 
  className, 
  showIcon = true,
  clickable = true
}: CategoryBadgeProps) {
  const content = (
    <>
      {showIcon && <span className="text-sm">{category.icon}</span>}
      <span>{category.name}</span>
    </>
  )

  const styles = {
    backgroundColor: `${category.color}15`,
    color: category.color,
    boxShadow: `0 0 0 1px ${category.color}20`
  }

  const baseClasses = cn(
    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm transition-all",
    clickable && "hover:scale-105 active:scale-95",
    className
  )

  if (clickable) {
    return (
      <Link 
        to={`/search?category=${category.slug}`}
        className={baseClasses}
        style={styles}
      >
        {content}
      </Link>
    )
  }

  return (
    <span className={baseClasses} style={styles}>
      {content}
    </span>
  )
}
