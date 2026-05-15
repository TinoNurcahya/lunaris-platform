import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SearchBarProps {
  className?: string
  inputClassName?: string
  placeholder?: string
  onSearch?: () => void
}

export default function SearchBar({ 
  className = '', 
  inputClassName = '',
  placeholder = 'Cari quote, lagu, artis...', 
  onSearch 
}: SearchBarProps) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`)
      setQuery('')
      onSearch?.()
    }
  }

  return (
    <form onSubmit={handleSearch} className={className}>
      <div className="relative w-full group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 group-focus-within:text-indigo-500 transition-colors" />
        <input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={cn(
            "w-full pl-11 pr-4 py-2.5 bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 rounded-full text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 dark:focus:border-indigo-500 focus:shadow-[0_0_0_2px_rgba(99,102,241,0.1)] transition-all",
            inputClassName
          )}
        />
      </div>
    </form>
  )
}
