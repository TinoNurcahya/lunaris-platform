import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FolderOpen, ChevronRight, Search, Sparkles } from 'lucide-react'
import { categoriesApi } from '@/api/comments'
import type { Category } from '@/types'

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await categoriesApi.list()
                setCategories(res.data?.data || [])
            } catch (error) {
                console.error('Failed to fetch categories:', error)
                setCategories([])
            } finally {
                setLoading(false)
            }
        }
        fetchCategories()
    }, [])

    const filteredCategories = (categories || []).filter(cat =>
        cat?.name?.toLowerCase().includes(search.toLowerCase())
    )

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
                        <p className="text-sm text-slate-500 dark:text-slate-400">Memuat kategori...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">

            {/* Background Glow */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-400/10 dark:bg-indigo-500/15 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-400/8 dark:bg-cyan-500/10 blur-[120px]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[50%] rounded-full bg-purple-400/5 dark:bg-purple-500/8 blur-[100px]" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg">
                            <FolderOpen className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                                Semua Kategori
                            </h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                Temukan quote berdasarkan kategori favoritmu
                            </p>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative max-w-md mt-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari kategori..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 transition"
                        />
                    </div>
                </motion.div>

                {/* Categories Grid */}
                {filteredCategories.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                        {filteredCategories.map((category, index) => (
                            <motion.div
                                key={category.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05, duration: 0.4 }}
                            >
                                <Link
                                    to={`/search?category=${category.slug}`}
                                    className="block group"
                                >
                                    <div
                                        className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-6 hover:bg-white/60 dark:hover:bg-white/10 transition-all hover:-translate-y-1 hover:shadow-lg"
                                        style={{ borderColor: `${category.color}40` }}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-3xl">{category.icon}</span>
                                            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all" />
                                        </div>
                                        <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-1">
                                            {category.name}
                                        </h3>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            {category.quotes_count || 0} quote
                                        </p>
                                        <div
                                            className="mt-3 h-1 w-12 rounded-full transition-all group-hover:w-full"
                                            style={{ backgroundColor: category.color }}
                                        />
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-20 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10"
                    >
                        <FolderOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                        <p className="text-slate-500 dark:text-slate-400">
                            {search ? 'Tidak ada kategori yang cocok' : 'Belum ada kategori tersedia'}
                        </p>
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="mt-3 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                                Hapus pencarian
                            </button>
                        )}
                    </motion.div>
                )}

                {/* Footer Note */}
                {filteredCategories.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-center mt-12 pt-6 border-t border-white/30 dark:border-white/10"
                    >
                        <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            {filteredCategories.length} kategori tersedia
                        </p>
                    </motion.div>
                )}
            </div>
        </div>
    )
}