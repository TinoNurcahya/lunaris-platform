import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, ArrowLeft, Sparkles, CheckCircle, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '@/api/auth'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Email tidak boleh kosong')
      return
    }

    setLoading(true)
    try {
      // API call for forgot password
      await authApi.forgotPassword({ email })
      setSent(true)
      toast.success('Link reset password telah dikirim ke email Anda.')
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Gagal mengirim link. Pastikan email Anda benar.'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!email) return
    setLoading(true)
    try {
      await authApi.forgotPassword({ email })
      toast.success('Link reset password telah dikirim ulang.')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengirim ulang link.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">

      {/* Background Glow - Konsisten dengan halaman lain */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] max-w-[800px] h-[70%] max-h-[600px] bg-gradient-to-r from-indigo-400/10 via-purple-400/8 to-cyan-400/10 dark:from-indigo-500/12 dark:via-purple-500/10 dark:to-cyan-500/12 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-blue-400/6 dark:bg-blue-500/8 rounded-full blur-[90px]" />
        <div className="absolute bottom-[20%] left-[10%] w-[250px] h-[250px] bg-violet-400/5 dark:bg-violet-500/6 rounded-full blur-[80px]" />

        {/* Micro stars */}
        <div className="hidden dark:block">
          <div className="absolute top-[15%] right-[25%] w-1 h-1 bg-indigo-400/30 rounded-full blur-[1px]" />
          <div className="absolute bottom-[30%] left-[20%] w-0.5 h-0.5 bg-cyan-400/25 rounded-full" />
          <div className="absolute top-[40%] right-[15%] w-0.5 h-0.5 bg-purple-400/20 rounded-full" />
        </div>
      </div>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-[500px]"
      >
        {/* Extra glow behind card */}
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 via-purple-500/15 to-cyan-500/20 dark:from-indigo-500/25 dark:via-purple-500/20 dark:to-cyan-500/25 rounded-[3rem] blur-[70px] pointer-events-none" />

        {/* Glass Card */}
        <div className="relative bg-white/35 dark:bg-[#0a0f1c]/25 backdrop-blur-2xl rounded-3xl border border-white/50 dark:border-white/12 shadow-2xl dark:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)] overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

          <div className="p-8 md:p-10 xl:p-12">

            {/* Logo Section */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 dark:from-indigo-500 dark:to-cyan-600 shadow-lg mb-5">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-display font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                Lunaris
              </h2>
            </div>

            {/* Icon & Title */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Mail className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-900 dark:text-white mb-3">
                Lupa Password?
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Masukkan email yang terdaftar. Kami akan mengirimkan tautan untuk mengatur ulang kata sandimu.
              </p>
            </div>

            <AnimatePresence mode="wait">
              {!sent ? (
                <motion.form
                  key="form"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  {/* Error Message */}
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 text-sm"
                      >
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Email Input */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider ml-1">
                      Alamat Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full px-5 py-3.5 bg-white/30 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-500/60 dark:placeholder:text-slate-400/50 outline-none focus:outline-none transition-all duration-300 rounded-xl text-[0.9375rem] leading-relaxed focus:border-indigo-400 dark:focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"
                      placeholder="nama@email.com"
                      required
                    />
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-600 dark:from-indigo-500 dark:via-indigo-500 dark:to-cyan-600 text-white rounded-xl font-semibold text-[0.9375rem] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed hover:shadow-[0_10px_25px_-8px_rgba(79,70,229,0.5)] hover:-translate-y-0.5"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                        />
                        Mengirim...
                      </span>
                    ) : (
                      'Kirim Link Reset'
                    )}
                  </motion.button>

                  {/* Back to Login */}
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 text-sm font-medium transition-colors pt-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Kembali ke Masuk
                  </Link>
                </motion.form>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Success Message */}
                  <div className="flex flex-col items-center text-center p-5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl">
                    <CheckCircle className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mb-3" />
                    <p className="text-emerald-700 dark:text-emerald-300 text-sm leading-relaxed">
                      Email instruksi telah dikirim! Periksa kotak masuk Anda untuk melanjutkan proses reset password.
                    </p>
                  </div>

                  {/* Use Another Email Button */}
                  <button
                    onClick={() => {
                      setSent(false)
                      setError('')
                    }}
                    className="w-full py-3.5 bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-white/50 dark:border-white/10 text-slate-700 dark:text-slate-200 rounded-xl font-medium text-sm transition-all hover:bg-white/60 dark:hover:bg-white/10 hover:-translate-y-0.5"
                  >
                    Gunakan Email Lain
                  </button>

                  {/* Resend Link */}
                  <div className="text-center pt-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Tidak menerima email?{' '}
                      <button
                        onClick={handleResend}
                        disabled={loading}
                        className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium disabled:opacity-50"
                      >
                        {loading ? 'Mengirim...' : 'Kirim ulang'}
                      </button>
                    </p>
                  </div>

                  {/* Back to Login */}
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 text-sm font-medium transition-colors pt-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Kembali ke Masuk
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-center text-[11px] text-slate-400 dark:text-slate-500 mt-6">
          Pastikan email yang Anda masukkan sudah terdaftar di Lunaris
        </p>
      </motion.div>
    </div>
  )
}