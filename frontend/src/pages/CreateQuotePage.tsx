import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { quotesApi } from '@/api/quotes'
import { categoriesApi } from '@/api/comments'
import { useAuthStore } from '@/stores/authStore'
import type { Category } from '@/types'
import QuoteForm, { type QuoteFormData } from '@/components/quote/QuoteForm'

export default function CreateQuotePage() {
  const { isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu')
      navigate('/login')
      return
    }
    categoriesApi.list()
      .then(r => setCategories(r.data.data))
      .catch(() => toast.error('Gagal memuat kategori'))
  }, [isAuthenticated, navigate])

  const handleSubmit = async (data: QuoteFormData) => {
    setError('')
    setLoading(true)
    try {
      await quotesApi.create({ ...data, tags: data.tags.length ? data.tags : undefined })
      toast.success('✨ Quote berhasil diposting!')
      navigate('/')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Gagal membuat quote.'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700 py-8 md:py-12">

      {/* Background subtle glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-400/8 dark:bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-cyan-400/6 dark:bg-cyan-500/8 rounded-full blur-[90px]" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 dark:from-indigo-500 dark:to-cyan-600 shadow-lg mb-4">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            Bagikan Inspirasi
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Tulis quote yang menginspirasi dan bagikan dengan komunitas
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <QuoteForm 
            categories={categories}
            onSubmit={handleSubmit}
            loading={loading}
            submitText="Publikasikan Quote"
            error={error}
          />
        </motion.div>
      </div>
    </div>
  )
}