import { useState, useEffect } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, UserPlus, UserCheck, ArrowLeft, Search, Loader2, X } from 'lucide-react'
import { usersApi } from '@/api/users'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'sonner'

interface FollowUser {
  id: number
  name: string
  username: string
  avatar_url?: string | null
  bio?: string | null
  is_following?: boolean
}

export default function FollowListPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const { isAuthenticated, user: currentUser } = useAuthStore()
  const [users, setUsers] = useState<FollowUser[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [search, setSearch] = useState('')
  const [followingIds, setFollowingIds] = useState<Set<number>>(new Set())
  
  const type = location.pathname.includes('followers') ? 'followers' : 'following'
  const isOwnProfile = currentUser?.id === Number(id)

  const fetchUsers = async () => {
    if (page === 1) setLoading(true)
    else setLoadingMore(true)

    try {
      const endpoint = type === 'followers' ? usersApi.followers : usersApi.following
      const res = await endpoint(Number(id), page)
      const usersData = res.data.data || []
      
      if (page === 1) {
        setUsers(usersData)
      } else {
        setUsers(prev => [...prev, ...usersData])
      }
      
      setHasMore(res.data.meta.current_page < res.data.meta.last_page)
      
      // Track following status untuk current user
      if (isAuthenticated && currentUser) {
        const followingSet = new Set(
          usersData
            .filter((u: FollowUser) => u.is_following)
            .map((u: FollowUser) => u.id)
        )
        setFollowingIds(prev => {
          if (page === 1) return followingSet
          const newSet = new Set(prev)
          followingSet.forEach(id => newSet.add(id))
          return newSet
        })
      }
    } catch (error) {
      console.error('Failed to fetch users:', error)
      toast.error('Gagal memuat data')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    setPage(1)
  }, [id, type])

  useEffect(() => {
    fetchUsers()
  }, [id, type, page])

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      setPage(prev => prev + 1)
    }
  }

  const handleFollow = async (userId: number, isCurrentlyFollowing: boolean) => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu')
      return
    }
    
    try {
      if (isCurrentlyFollowing) {
        await usersApi.unfollow(userId)
        setFollowingIds(prev => {
          const newSet = new Set(prev)
          newSet.delete(userId)
          return newSet
        })
        setUsers(prev => prev.map(u => 
          u.id === userId ? { ...u, is_following: false } : u
        ))
        toast.success('Berhenti mengikuti')
      } else {
        await usersApi.follow(userId)
        setFollowingIds(prev => new Set([...prev, userId]))
        setUsers(prev => prev.map(u => 
          u.id === userId ? { ...u, is_following: true } : u
        ))
        toast.success('Berhasil mengikuti')
      }
    } catch (error) {
      toast.error('Gagal mengupdate status')
    }
  }

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.username.toLowerCase().includes(search.toLowerCase())
  )

  const title = type === 'followers' ? 'Pengikut' : 'Mengikuti'
  const emptyMessage = type === 'followers' 
    ? 'Belum ada pengikut' 
    : 'Belum mengikuti siapa pun'

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">
      
      {/* Background Glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-400/8 dark:bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-cyan-400/6 dark:bg-cyan-500/8 rounded-full blur-[90px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link 
            to={`/user/${id}`}
            className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Profil
          </Link>
          
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800 dark:text-white">
                {title}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {users.length} {type === 'followers' ? 'pengikut' : 'diikuti'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Link
            to={`/user/${id}/followers`}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              type === 'followers'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md'
                : 'bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-white/50 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Pengikut
          </Link>
          <Link
            to={`/user/${id}/following`}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              type === 'following'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md'
                : 'bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-white/50 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Mengikuti
          </Link>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Cari ${type === 'followers' ? 'pengikut' : 'yang diikuti'}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-10 py-3 bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-white/50 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-400 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Users List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-[60px]" />
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500 relative" />
            </div>
          </div>
        ) : filteredUsers.length > 0 ? (
          <AnimatePresence>
            <div className="space-y-3">
              {filteredUsers.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-4 flex items-center justify-between hover:bg-white/60 dark:hover:bg-white/10 transition-all group"
                >
                  <Link to={`/user/${user.id}`} className="flex items-center gap-3 flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-bold shadow-md group-hover:scale-105 transition-transform">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white">{user.name}</p>
                      <p className="text-xs text-slate-400">@{user.username}</p>
                      {user.bio && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1 max-w-md">
                          {user.bio}
                        </p>
                      )}
                    </div>
                  </Link>
                  
                  {/* Follow Button - only show for other users */}
                  {isAuthenticated && currentUser?.id !== user.id && (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleFollow(user.id, followingIds.has(user.id) || user.is_following || false)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        followingIds.has(user.id) || user.is_following
                          ? 'bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400'
                          : 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                      }`}
                    >
                      {followingIds.has(user.id) || user.is_following ? (
                        <><UserCheck className="w-4 h-4" /> Mengikuti</>
                      ) : (
                        <><UserPlus className="w-4 h-4" /> Ikuti</>
                      )}
                    </motion.button>
                  )}
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        ) : (
          <div className="text-center py-16 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10">
            <Search className="w-12 h-12 text-slate-400 mx-auto mb-3 opacity-50" />
            <p className="text-slate-500 dark:text-slate-400">{emptyMessage}</p>
          </div>
        )}

        {/* Load More Button */}
        {hasMore && !search && (
          <div className="flex justify-center pt-8">
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="relative group px-8 py-3 bg-white dark:bg-white/5 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-300 disabled:opacity-50"
            >
              {loadingMore ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <span>Memuat...</span>
                </div>
              ) : (
                "Lihat Lebih Banyak"
              )}
            </button>
          </div>
        )}

        {!hasMore && users.length > 10 && !search && (
          <div className="text-center py-10">
            <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
              ✨ Sudah menampilkan semua data ✨
            </p>
          </div>
        )}
      </div>
    </div>
  )
}