import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number
  color: 'blue' | 'indigo' | 'orange' | 'red'
  isAlert?: boolean
}

const colorClasses: Record<string, string> = {
  blue: 'from-blue-500/20 to-blue-500/10 border-blue-500/30 text-blue-500',
  indigo: 'from-indigo-500/20 to-indigo-500/10 border-indigo-500/30 text-indigo-500',
  orange: 'from-orange-500/20 to-orange-500/10 border-orange-500/30 text-orange-500',
  red: 'from-red-500/20 to-red-500/10 border-red-500/30 text-red-500',
}

export default function StatCard({ icon: Icon, label, value, color, isAlert }: StatCardProps) {
  return (
    <div className={`bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-5 ${isAlert ? 'ring-2 ring-red-500/30' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">{value?.toLocaleString() || 0}</p>
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}