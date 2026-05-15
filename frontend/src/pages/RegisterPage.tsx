import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Check, Sparkles, Star } from 'lucide-react'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'sonner'
import api, { fetchCsrfCookie } from '@/api/axios'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    password_confirmation: ''
  })
  const [showPw, setShowPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)

    try {
      // PENTING: Ambil CSRF cookie terlebih dahulu untuk Laravel Sanctum
      await fetchCsrfCookie()

      const { data } = await authApi.register(form)

      // Simpan user ke store
      setUser(data.user)

      toast.success('Akun berhasil dibuat! Selamat bergabung.')
      navigate('/')
    } catch (err: any) {
      console.error('Registration error:', err)

      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors)
        toast.error('Gagal mendaftar. Periksa kembali form Anda.')
      } else {
        toast.error(err.response?.data?.message || 'Registrasi gagal.')
      }
    } finally {
      setLoading(false)
    }
  }

  const fieldError = (f: string) => errors[f]?.[0]

  const features = [
    "Akses gratis ke ribuan quote",
    "Simpan quote favorit Anda",
    "Berbagi inspirasi dengan komunitas"
  ]

  const inputClassName = "w-full px-5 py-3.5 bg-white/30 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-500/60 dark:placeholder:text-slate-400/50 outline-none focus:outline-none transition-all duration-300 rounded-xl text-[0.9375rem] leading-relaxed focus:border-indigo-400 dark:focus:border-indigo-400 focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]"

  return (
    // STRUKTUR TETAP: -mt-16 pt-16 (navbar compensation)
    <div className="-mt-16 pt-16 min-h-screen flex overflow-hidden relative bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700 text-slate-900 dark:text-slate-200 selection:bg-indigo-500/30">

      {/* Background Glow */}
      {/* ========== BACKGROUND GLOW - FOKUS DI SEKITAR FORM SAJA ========== */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Glow utama - tepat di belakang form card (posisi kanan) */}
        <div
          className="absolute right-[5%] lg:right-[15%] top-1/2 -translate-y-1/2 w-[500px] h-[550px] bg-gradient-to-r from-indigo-400/15 via-purple-400/12 to-cyan-400/15 dark:from-indigo-500/20 dark:via-purple-500/15 dark:to-cyan-500/20 rounded-full blur-[100px]"
          style={{ animationDuration: '8s' }}
        />

        {/* Glow pendukung - sedikit di kiri form untuk keseimbangan */}
        <div
          className="absolute left-[10%] lg:left-[20%] top-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-blue-400/10 dark:bg-blue-500/12 rounded-full blur-[90px]"
        />

        {/* Glow soft - hanya di area form (kanan bawah) */}
        <div
          className="absolute right-[8%] bottom-[20%] w-[350px] h-[350px] bg-violet-400/10 dark:bg-violet-500/12 rounded-full blur-[85px]"
        />

        {/* Micro accent - sangat subtle, hanya setitik cahaya */}
        <div className="absolute right-[20%] top-[40%] w-1 h-1 bg-indigo-400/30 rounded-full blur-[2px]" />
        <div className="absolute right-[25%] bottom-[35%] w-0.5 h-0.5 bg-cyan-400/25 rounded-full blur-[1px]" />
      </div>

      {/* FLEX CONTAINER - sekarang full height dari awal karena min-h-screen sudah di parent */}
      <div className="flex w-full z-10">

        {/* LEFT SECTION - Branding dengan min-h-screen agar penuh */}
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
                <span className="text-slate-800 dark:text-white/95">"Bergabunglah dalam</span>
                <br />
                <span className="bg-gradient-to-r from-indigo-600 to-cyan-600 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent"> perjalanan kata</span>
                <br />
                <span className="text-slate-800 dark:text-white/95">yang bermakna."</span>
              </h2>
              <div className="flex items-center gap-3">
                <div className="h-px w-10 bg-gradient-to-r from-indigo-500 to-transparent" />
                <p className="text-indigo-600 dark:text-indigo-400 text-[11px] tracking-[0.25em] uppercase font-semibold">LUNARIS</p>
              </div>
            </div>

            <div className="space-y-4 pt-4">
              {features.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3 group"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" strokeWidth={2.5} />
                  </div>
                  <span className="text-[0.9375rem] font-medium text-slate-700 dark:text-slate-200 tracking-wide">{feature}</span>
                </motion.div>
              ))}
            </div>

            <div className="pt-6 border-t border-slate-200/40 dark:border-white/5">
              <p className="text-xs text-slate-500 dark:text-slate-400 italic flex items-center gap-2">
                <Star className="w-3 h-3 fill-indigo-400/50 stroke-indigo-500" />
                ribuan kata, satu komunitas
              </p>
            </div>
          </motion.div>
        </div>

        {/* RIGHT SECTION - Form dengan min-h-screen juga */}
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
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Buat Akun Baru</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 leading-relaxed">Mulai perjalanan kata yang bermakna bersama Lunaris</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Nama & Username */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Nama Lengkap</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        className={inputClassName}
                        placeholder="John Doe"
                        required
                      />
                      {fieldError('name') && <p className="text-[10px] text-rose-500 mt-1">{fieldError('name')}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Username</label>
                      <input
                        type="text"
                        value={form.username}
                        onChange={e => setForm({ ...form, username: e.target.value })}
                        className={inputClassName}
                        placeholder="johndoe"
                        required
                        autoComplete="username"
                      />
                      {fieldError('username') && <p className="text-[10px] text-rose-500 mt-1">{fieldError('username')}</p>}
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Alamat Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      className={inputClassName}
                      placeholder="nama@email.com"
                      required
                      autoComplete="email"
                    />
                    {fieldError('email') && <p className="text-[10px] text-rose-500 mt-1">{fieldError('email')}</p>}
                  </div>

                  {/* Password & Confirm */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Password</label>
                      <div className="relative">
                        <input
                          type={showPw ? 'text' : 'password'}
                          value={form.password}
                          onChange={e => setForm({ ...form, password: e.target.value })}
                          className={`${inputClassName} pr-11`}
                          placeholder="••••••••"
                          required
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw(!showPw)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-indigo-600 transition-colors"
                        >
                          {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {fieldError('password') && <p className="text-[10px] text-rose-500 mt-1">{fieldError('password')}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Konfirmasi Password</label>
                      <div className="relative">
                        <input
                          type={showConfirmPw ? 'text' : 'password'}
                          value={form.password_confirmation}
                          onChange={e => setForm({ ...form, password_confirmation: e.target.value })}
                          className={`${inputClassName} pr-11`}
                          placeholder="••••••••"
                          required
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPw(!showConfirmPw)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 hover:text-indigo-600 transition-colors"
                        >
                          {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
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
                      "Daftar Sekarang"
                    )}
                  </button>

                  {/* Terms */}
                  <div className="text-center pt-2">
                    <p className="text-[10px] text-slate-500 dark:text-slate-400/80 leading-relaxed">
                      Dengan mendaftar, Anda menyetujui{' '}
                      <Link to="/terms" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                        Syarat & Ketentuan
                      </Link>{' '}
                      kami
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="relative flex items-center gap-3 pt-1">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300/50 dark:via-white/10 to-transparent" />
                    <span className="text-[9px] uppercase tracking-wider text-slate-400">atau</span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300/50 dark:via-white/10 to-transparent" />
                  </div>

                  {/* Login Link */}
                  <p className="text-center text-sm text-slate-600 dark:text-slate-300">
                    Sudah punya akun?{' '}
                    <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline underline-offset-2 transition">
                      Masuk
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
          “Bergabunglah dalam perjalanan kata yang bermakna.”
        </p>
      </div>
    </div>
  )
}