import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Quote, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { quotesApi } from '@/api/quotes'
import { categoriesApi } from '@/api/comments'
import { useAuthStore } from '@/stores/authStore'
import type { Category } from '@/types'
import QuoteForm, { type QuoteFormData } from '@/components/quote/QuoteForm'
import LoadingSpinner from '@/components/common/LoadingSpinner'

export default function EditQuotePage() {
  const { id } = useParams<{ id: string }>()
  const { user, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  
  const [categories, setCategories] = useState<Category[]>([])
  const [initialData, setInitialData] = useState<QuoteFormData | undefined>()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Silakan login terlebih dahulu')
      navigate('/login')
      return
    }

    const fetchData = async () => {
      try {
        const [catRes, quoteRes] = await Promise.all([
          categoriesApi.list(),
          quotesApi.show(Number(id))
        ])
        
        setCategories(catRes.data.data)
        
        const q = quoteRes.data.data
        
        // Security check: only owner or admin
        if (q.user_id !== user?.id && user?.role !== 'admin') {
          toast.error('Anda tidak memiliki izin untuk mengedit quote ini')
          navigate('/')
          return
        }

        setInitialData({
          content: q.content,
          category_id: q.category?.id || 0,
          song_title: q.song_title || '',
          song_artist: q.song_artist || '',
          song_lyric_snippet: q.song_lyric_snippet || '',
          spotify_url: q.spotify_url || '',
          bg_color: q.bg_color || '#1a1a2e',
          tags: q.tags ? q.tags.map((t: { name: string }) => t.name) : []
        })
      } catch (err) {
        console.error(err)
        toast.error('Gagal memuat data quote')
        navigate('/')
      } finally {
        setFetching(false)
      }
    }

    fetchData()
  }, [id, isAuthenticated, navigate, user])

  const handleSubmit = async (data: QuoteFormData) => {
    setError('')
    setLoading(true)
    try {
      const res = await quotesApi.update(Number(id), { ...data, tags: data.tags.length ? data.tags : [] })
      toast.success(res.data.message)
      navigate(`/quote/${id}`)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Gagal memperbarui quote.'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return <LoadingSpinner fullPage />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700 py-8 md:py-12">
      
      {/* Background subtle glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-400/8 dark:bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-cyan-400/6 dark:bg-cyan-500/8 rounded-full blur-[90px]" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6">
        
        {/* Navigation */}
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 mb-6 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Kembali</span>
        </button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg mb-4">
            <Quote className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            Edit Quote
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Perbarui quote inspirasimu. Perubahan akan ditinjau kembali oleh admin.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <QuoteForm 
            initialData={initialData}
            categories={categories}
            onSubmit={handleSubmit}
            loading={loading}
            submitText="Simpan Perubahan"
            error={error}
          />
        </motion.div>
      </div>
    </div>
  )
}
