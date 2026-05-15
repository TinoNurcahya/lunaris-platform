import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Search, Sparkles, ArrowLeft, Compass } from 'lucide-react'

export default function NotFoundPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] flex items-center justify-center px-4 transition-colors duration-700">

            {/* Background Glow */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-indigo-400/10 via-purple-400/8 to-cyan-400/10 dark:from-indigo-500/15 dark:via-purple-500/10 dark:to-cyan-500/15 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-blue-400/6 dark:bg-blue-500/8 rounded-full blur-[90px]" />
                <div className="absolute top-1/4 left-1/4 w-[250px] h-[250px] bg-violet-400/5 dark:bg-violet-500/6 rounded-full blur-[80px]" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 text-center max-w-md w-full"
            >
                {/* 404 Illustration */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1, type: 'spring' }}
                    className="mb-8"
                >
                    <div className="w-36 h-36 mx-auto bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 rounded-full flex items-center justify-center border border-white/40 dark:border-white/10">
                        <div className="relative">
                            <span className="text-7xl font-display font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent">
                                404
                            </span>
                            <Compass className="absolute -top-6 -right-8 w-8 h-8 text-indigo-400/60 dark:text-indigo-400/40" />
                        </div>
                    </div>
                </motion.div>

                {/* Title */}
                <motion.h1
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-2xl md:text-3xl font-display font-bold text-slate-800 dark:text-white mb-3"
                >
                    Halaman Tidak Ditemukan
                </motion.h1>

                {/* Description */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25 }}
                    className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed"
                >
                    Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
                    Mungkin Anda bisa kembali ke beranda atau mencari quote lainnya.
                </motion.p>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex flex-col sm:flex-row gap-3 justify-center"
                >
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-medium hover:shadow-lg transition-all hover:-translate-y-0.5"
                    >
                        <Home className="w-4 h-4" />
                        Kembali ke Beranda
                    </Link>

                    <Link
                        to="/search"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-white/50 dark:border-white/10 text-slate-700 dark:text-slate-200 rounded-xl font-medium hover:bg-white/60 dark:hover:bg-white/10 transition-all hover:-translate-y-0.5"
                    >
                        <Search className="w-4 h-4" />
                        Cari Quote
                    </Link>
                </motion.div>

                {/* Back to previous page */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.35 }}
                    onClick={() => window.history.back()}
                    className="inline-flex items-center gap-2 mt-6 text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Kembali ke halaman sebelumnya
                </motion.button>

                {/* Footer Note */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="mt-12 pt-6 border-t border-white/30 dark:border-white/10"
                >
                    <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Lunaris — Temukan inspirasi dalam setiap kata
                    </p>
                </motion.div>
            </motion.div>
        </div>
    )
}