import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Sparkles, Star } from 'lucide-react'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'sonner'
import { fetchCsrfCookie } from '@/api/axios' // <-- Tambahkan import ini

export default function LoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      // PENTING: Ambil CSRF cookie terlebih dahulu untuk Laravel Sanctum
      await fetchCsrfCookie()

      const { data } = await authApi.login(form)
      setUser(data.user, data.token)
      toast.success('Selamat datang kembali!')
      navigate('/')
    } catch (err: any) {
      console.error('Login error:', err)
      toast.error(err.response?.data?.message || 'Login gagal. Cek kembali email/password Anda.')
    } finally {
      setLoading(false)
    }
  }

  const inputClassName = "w-full px-5 py-3.5 bg-white/30 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-500/60 dark:placeholder:text-slate-400/50 outline-none focus:outline-none transition-all duration-300 rounded-xl text-[0.9375rem] leading-relaxed focus:border-indigo-400 dark:focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"

  return (
    <div className="-mt-16 pt-16 min-h-screen flex overflow-hidden relative bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700 text-slate-900 dark:text-slate-200 selection:bg-indigo-500/30">

      {/* ========== BACKGROUND GLOW - FOKUS DI SEKITAR FORM SAJA ========== */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Glow ambient utama - menyebar ke seluruh layar (posisi tengah) */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] max-w-[1000px] h-[70%] max-h-[700px] bg-gradient-to-r from-indigo-400/10 via-purple-400/8 to-cyan-400/10 dark:from-indigo-500/12 dark:via-purple-500/10 dark:to-cyan-500/12 rounded-full blur-[120px]"
          style={{ animationDuration: '12s' }}
        />

        {/* Glow sekunder - pojok kanan bawah (soft) */}
        <div
          className="absolute bottom-[10%] right-[5%] w-[400px] h-[400px] bg-blue-400/8 dark:bg-blue-500/10 rounded-full blur-[100px]"
        />

        {/* Glow tersier - pojok kiri atas (balance) */}
        <div
          className="absolute top-[10%] left-[5%] w-[350px] h-[350px] bg-violet-400/6 dark:bg-violet-500/8 rounded-full blur-[90px]"
        />

        {/* Micro accent - sangat redup, hanya untuk tekstur */}
        <div className="absolute top-[30%] right-[15%] w-1 h-1 bg-indigo-400/20 rounded-full blur-[1px]" />
        <div className="absolute bottom-[25%] left-[20%] w-0.5 h-0.5 bg-cyan-400/15 rounded-full blur-[0.5px]" />
        <div className="absolute top-[60%] right-[30%] w-0.5 h-0.5 bg-purple-400/15 rounded-full blur-[0.5px]" />
      </div>

      <div className="flex w-full z-10">

        {/* LEFT SECTION - Branding (sama persis dengan register) */}
        <div className="hidden lg:flex flex-1 flex-col justify-center px-14 xl:px-24 2xl:px-32 min-h-screen">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.21, 0.98, 0.35, 1] }}
            className="space-y-10 max-w-xl"
          >
            <div className="relative">
              <h1 className="text-5xl xl:text-6xl font-bold tracking-tight bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                Lunaris
              </h1>
              <div className="absolute -bottom-2 left-0 w-20 h-[2px] bg-gradient-to-r from-indigo-500 to-transparent rounded-full" />
              <Sparkles className="absolute -top-2 -right-6 w-5 h-5 text-indigo-500/70 dark:text-indigo-400/70" />
            </div>

            <div className="space-y-6">
              <h2 className="text-4xl xl:text-5xl 2xl:text-6xl font-bold leading-[1.2] tracking-[-0.02em]">
                <span className="text-slate-800 dark:text-white/95">"Setiap login adalah</span>
                <br />
                <span className="bg-gradient-to-r from-indigo-600 to-cyan-600 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent"> awal cerita baru</span>
                <br />
                <span className="text-slate-800 dark:text-white/95">bersama Lunaris."</span>
              </h2>
              <div className="flex items-center gap-3">
                <div className="h-px w-10 bg-gradient-to-r from-indigo-500 to-transparent" />
                <p className="text-indigo-600 dark:text-indigo-400 text-[11px] tracking-[0.25em] uppercase font-semibold">LUNARIS</p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200/40 dark:border-white/5">
              <p className="text-xs text-slate-500 dark:text-slate-400 italic flex items-center gap-2">
                <Star className="w-3 h-3 fill-indigo-400/50 stroke-indigo-500" />
                ribuan kata, satu komunitas
              </p>
            </div>
          </motion.div>
        </div>

        {/* RIGHT SECTION - Form Login (sama persis dengan register) */}
        <div className="flex-1 flex items-center justify-center p-5 md:p-8 lg:justify-end lg:pr-16 xl:pr-28 min-h-screen">
          <div className="relative w-full max-w-[520px]">

            {/* Extra glow di belakang card */}
            <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/30 via-purple-500/25 to-cyan-500/30 dark:from-indigo-500/40 dark:via-purple-500/35 dark:to-cyan-500/40 rounded-[3rem] blur-[70px] z-0 pointer-events-none" />

            {/* Glass Card */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, type: "spring", stiffness: 300, damping: 28 }}
              className="relative z-10 w-full bg-white/35 dark:bg-[#0a0f1c]/25 backdrop-blur-2xl border border-white/50 dark:border-white/12 rounded-3xl shadow-2xl dark:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)] overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

              <div className="p-8 md:p-10 xl:p-12">
                <div className="mb-9">
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Selamat Datang</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 leading-relaxed">Masuk ke akun Lunaris Anda</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email Input */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Email atau Username</label>
                      <input
                        type="text"
                        value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        className={inputClassName}
                        placeholder="nama@email.com"
                        required
                        autoComplete="username"
                      />
                  </div>

                  {/* Password Input */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Password</label>
                    <div className="relative">
                      <input
                        type={showPw ? 'text' : 'password'}
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        className={`${inputClassName} pr-11 tracking-wide`}
                        placeholder="••••••••"
                        required
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw(!showPw)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-indigo-600 transition-colors"
                      >
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember & Forgot Password */}
                  <div className="flex items-center justify-between py-1">
                    <div
                      className="flex items-center gap-2 group cursor-pointer"
                      onClick={() => setForm({ ...form, remember: !form.remember })}
                    >
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${form.remember ? 'bg-indigo-600 border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500' : 'border-slate-300 dark:border-slate-600 group-hover:border-slate-400 dark:group-hover:border-slate-400'}`}>
                        {form.remember && <div className="w-2 h-2 bg-white rounded-sm" />}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 cursor-pointer">Ingat saya</span>
                    </div>
                    <Link to="/forgot-password" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline transition-colors">
                      Lupa password?
                    </Link>
                  </div>

                  {/* Login Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 mt-4 bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-600 dark:from-indigo-500 dark:via-indigo-500 dark:to-cyan-600 text-white rounded-xl font-semibold text-[0.9375rem] transition-all duration-300 active:scale-[0.97] disabled:opacity-60 hover:shadow-[0_10px_25px_-8px_rgba(79,70,229,0.5)] hover:-translate-y-0.5"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Memproses...
                      </span>
                    ) : (
                      "Masuk"
                    )}
                  </button>

                  {/* Divider */}
                  <div className="relative flex items-center gap-3 pt-2">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300/50 dark:via-white/10 to-transparent" />
                    <span className="text-[9px] uppercase tracking-wider text-slate-400">atau</span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300/50 dark:via-white/10 to-transparent" />
                  </div>

                  {/* Google Button - Commented out for now
                  <button
                    type="button"
                    onClick={() => {
                      const baseUrl = import.meta.env.VITE_API_URL || window.location.origin
                      window.location.href = `${baseUrl}/auth/google`
                    }}
                    className="w-full py-3.5 bg-white/50 dark:bg-white/5 backdrop-blur-sm border border-slate-200/60 dark:border-white/10 text-slate-700 dark:text-white rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-3 text-[0.9375rem] hover:-translate-y-0.5 hover:bg-white/70 dark:hover:bg-white/10 hover:shadow-md"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    Masuk dengan Google
                  </button>
                  */}

                  {/* Register Link */}
                  <p className="text-center text-sm text-slate-600 dark:text-slate-300 pt-2">
                    Belum punya akun?{' '}
                    <Link to="/register" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline underline-offset-2 transition">
                      Daftar
                    </Link>
                  </p>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile floating quote */}
      <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <p className="text-[10px] text-slate-500 dark:text-slate-400 bg-white/60 dark:bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full shadow-sm">
          “Setiap login adalah awal cerita baru bersama Lunaris.”
        </p>
      </div>
    </div>
  )
}
