import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Medal, Star, Crown, Sparkles, TrendingUp, Award } from 'lucide-react'
import { usersApi } from '@/api/users'
import type { User } from '@/types'

export default function LeaderboardPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState<'all' | 'weekly' | 'monthly'>('all')

  useEffect(() => {
    usersApi.leaderboard(timeframe)
      .then(res => setUsers(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [timeframe])

  const getMedalIcon = (index: number) => {
    if (index === 0) return <Crown className="w-6 h-6 text-yellow-500" />
    if (index === 1) return <Medal className="w-6 h-6 text-slate-400" />
    if (index === 2) return <Medal className="w-6 h-6 text-amber-600" />
    return null
  }

  const getMedalBg = (index: number) => {
    if (index === 0) return 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30'
    if (index === 1) return 'from-slate-500/20 to-gray-500/20 border-slate-500/30'
    if (index === 2) return 'from-amber-600/20 to-orange-600/20 border-amber-600/30'
    return ''
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500/20 dark:bg-indigo-600/30 rounded-full blur-[60px]" />
          <div className="flex flex-col items-center gap-4 relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              className="w-12 h-12 border-3 border-indigo-500/30 border-t-indigo-600 dark:border-indigo-400/30 dark:border-t-indigo-500 rounded-full"
            />
            <p className="text-sm text-slate-500 dark:text-slate-400">Memuat papan peringkat...</p>
          </div>
        </div>
      </div>
    )
  }

  const topThree = users.slice(0, 3)
  const restUsers = users.slice(3)

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">

      {/* Background Glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-yellow-400/8 dark:bg-yellow-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-indigo-400/6 dark:bg-indigo-500/8 rounded-full blur-[90px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-amber-400/5 dark:bg-amber-500/6 rounded-full blur-[80px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-amber-500/20 mb-5">
            <Trophy className="w-10 h-10 text-yellow-500" />
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold bg-gradient-to-r from-yellow-600 to-amber-600 dark:from-yellow-400 dark:to-amber-500 bg-clip-text text-transparent mb-3">
            Hall of Fame
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Para penyair paling inspiratif di Lunaris
          </p>
        </motion.div>

        {/* Timeframe Filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center mb-10"
        >
          <div className="inline-flex gap-1 p-1 bg-white/40 dark:bg-white/5 backdrop-blur-sm rounded-full border border-white/40 dark:border-white/10">
            {[
              { value: 'all', label: 'Sepanjang Masa' },
              { value: 'weekly', label: 'Minggu Ini' },
              { value: 'monthly', label: 'Bulan Ini' }
            ].map(t => (
              <button
                key={t.value}
                onClick={() => setTimeframe(t.value as typeof timeframe)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${timeframe === t.value
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Top 3 Podium */}
        {topThree.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10"
          >
            {/* 2nd Place */}
            {topThree[1] && (
              <div className="order-2 md:order-1 mt-8 md:mt-12">
                <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-6 text-center hover:shadow-xl transition-all duration-300">
                  <div className="relative">
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-slate-400 to-gray-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                        {topThree[1].name.charAt(0).toUpperCase()}
                      </div>
                      <Medal className="absolute -top-2 -right-2 w-6 h-6 text-slate-400" />
                    </div>
                  </div>
                  <div className="mt-10">
                    <Link to={`/user/${topThree[1].id}`} className="font-bold text-lg hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block truncate">
                      {topThree[1].name}
                    </Link>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">@{topThree[1].username}</p>
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <Star className="w-4 h-4 text-indigo-500" />
                      <span className="font-semibold">Lv. {topThree[1].level}</span>
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{topThree[1].xp} XP</p>
                  </div>
                </div>
              </div>
            )}

            {/* 1st Place */}
            {topThree[0] && (
              <div className="order-1 md:order-2">
                <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 backdrop-blur-xl rounded-2xl border-2 border-yellow-500/30 dark:border-yellow-500/40 p-6 text-center shadow-xl hover:shadow-2xl transition-all duration-300">
                  <div className="relative">
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-500 to-amber-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg ring-4 ring-yellow-500/30">
                        {topThree[0].name.charAt(0).toUpperCase()}
                      </div>
                      <Crown className="absolute -top-3 -right-2 w-8 h-8 text-yellow-500" />
                    </div>
                  </div>
                  <div className="mt-14">
                    <Link to={`/user/${topThree[0].id}`} className="font-bold text-xl hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block truncate">
                      {topThree[0].name}
                    </Link>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">@{topThree[0].username}</p>
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold">Lv. {topThree[0].level}</span>
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{topThree[0].xp} XP</p>
                  </div>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {topThree[2] && (
              <div className="order-3 md:order-3 mt-8 md:mt-16">
                <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-6 text-center hover:shadow-xl transition-all duration-300">
                  <div className="relative">
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-600 to-orange-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                        {topThree[2].name.charAt(0).toUpperCase()}
                      </div>
                      <Medal className="absolute -top-2 -right-2 w-6 h-6 text-amber-600" />
                    </div>
                  </div>
                  <div className="mt-10">
                    <Link to={`/user/${topThree[2].id}`} className="font-bold text-lg hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block truncate">
                      {topThree[2].name}
                    </Link>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">@{topThree[2].username}</p>
                    <div className="flex items-center justify-center gap-2 text-sm">
                      <Star className="w-4 h-4 text-indigo-500" />
                      <span className="font-semibold">Lv. {topThree[2].level}</span>
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{topThree[2].xp} XP</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Rest of Users List */}
        {restUsers.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-3"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              <h2 className="text-lg font-display font-semibold text-slate-800 dark:text-white">Peringkat Lainnya</h2>
            </div>

            <div className="space-y-3">
              {restUsers.map((user, index) => {
                const rank = index + 4
                return (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + index * 0.03 }}
                    className="group bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-xl border border-white/50 dark:border-white/10 p-4 flex items-center gap-4 hover:bg-white/60 dark:hover:bg-white/10 transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* Rank */}
                    <div className="w-10 text-center">
                      <span className="text-sm font-bold text-slate-500 dark:text-slate-400">#{rank}</span>
                    </div>

                    {/* Avatar */}
                    <Link to={`/user/${user.id}`} className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-bold shadow-md group-hover:scale-105 transition-transform">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    </Link>

                    {/* User Info */}
                    <div className="flex-1 min-w-0">
                      <Link to={`/user/${user.id}`} className="font-semibold text-slate-800 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate block">
                        {user.name}
                      </Link>
                      <p className="text-xs text-slate-400 dark:text-slate-500 truncate">@{user.username}</p>
                    </div>

                    {/* XP & Level */}
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 mb-1">
                        <Star className="w-3.5 h-3.5 fill-indigo-500" />
                        <span className="font-semibold text-sm">Lv. {user.level}</span>
                      </div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{user.xp} XP</p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {users.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10"
          >
            <Award className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400">Belum ada data untuk periode ini.</p>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">Ayo mulai berkontribusi!</p>
          </motion.div>
        )}

        {/* Footer Note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-[11px] text-slate-400 dark:text-slate-500 mt-8"
        >
          Peringkat diperbarui berdasarkan XP yang dikumpulkan dari interaksi quote
        </motion.p>
      </div>
    </div>
  )
}