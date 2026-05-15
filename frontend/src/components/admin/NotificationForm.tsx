import { useState } from 'react'
import { Bell, Send, Loader2, Eye, User, Users, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'

interface NotificationFormProps {
  title: string
  setTitle: (value: string) => void
  message: string
  setMessage: (value: string) => void
  type: 'info' | 'success' | 'warning' | 'error'
  setType: (value: 'info' | 'success' | 'warning' | 'error') => void
  loading: boolean
  onSubmit: () => void
  onSendTest?: () => Promise<void>
}

export default function NotificationForm({
  title,
  setTitle,
  message,
  setMessage,
  type,
  setType,
  loading,
  onSubmit,
  onSendTest
}: NotificationFormProps) {
  const [sendingTest, setSendingTest] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const isFormValid = title.trim().length > 0 && message.trim().length > 0

  const handleSendTest = async () => {
    if (!isFormValid) {
      toast.error('Isi judul dan pesan terlebih dahulu')
      return
    }
    if (onSendTest) {
      setSendingTest(true)
      await onSendTest()
      setSendingTest(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Bell className="w-6 h-6 text-indigo-500" />
          Kirim Notifikasi Massal
        </h1>

        <button
          onClick={() => setShowPreview(!showPreview)}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-white/40 dark:bg-white/5 rounded-xl border border-white/50 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/10 transition"
        >
          <Eye className="w-4 h-4" />
          {showPreview ? 'Tutup Preview' : 'Lihat Preview'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-6">
          <div className="space-y-5">
            {/* Notification Type */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Tipe Notifikasi
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(['info', 'success', 'warning', 'error'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${type === t
                        ? t === 'info' ? 'bg-blue-500 text-white shadow-md'
                          : t === 'success' ? 'bg-green-500 text-white shadow-md'
                            : t === 'warning' ? 'bg-yellow-500 text-white shadow-md'
                              : 'bg-red-500 text-white shadow-md'
                        : `bg-${t === 'info' ? 'blue' : t === 'success' ? 'green' : t === 'warning' ? 'yellow' : 'red'}-500/10 
                           text-${t === 'info' ? 'blue' : t === 'success' ? 'green' : t === 'warning' ? 'yellow' : 'red'}-600`
                      }`}
                  >
                    {t === 'info' && 'Info'}
                    {t === 'success' && 'Sukses'}
                    {t === 'warning' && 'Peringatan'}
                    {t === 'error' && 'Error'}
                  </button>
                ))}
              </div>
            </div>

            {/* Title Input */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Judul <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 100))}
                placeholder="Contoh: Pengumuman Penting"
                className="w-full px-4 py-2.5 bg-white/50 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl focus:outline-none focus:border-indigo-400 transition"
                maxLength={100}
              />
              <div className="flex justify-end mt-1">
                <span className={`text-xs ${title.length > 90 ? 'text-yellow-500' : 'text-slate-400'}`}>
                  {title.length}/100
                </span>
              </div>
            </div>

            {/* Message Input */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Pesan <span className="text-red-500">*</span>
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 500))}
                placeholder="Tulis pesan notifikasi di sini..."
                rows={4}
                className="w-full px-4 py-2.5 bg-white/50 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl focus:outline-none focus:border-indigo-400 transition resize-none"
                maxLength={500}
              />
              <div className="flex justify-end mt-1">
                <span className={`text-xs ${message.length > 450 ? 'text-yellow-500' : 'text-slate-400'}`}>
                  {message.length}/500
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={onSubmit}
                disabled={loading || !isFormValid}
                className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Mengirim...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Users className="w-4 h-4" />
                    Kirim ke Semua User
                  </span>
                )}
              </button>

              {onSendTest && (
                <button
                  onClick={handleSendTest}
                  disabled={sendingTest || !isFormValid}
                  className="px-4 py-3 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 text-slate-700 dark:text-slate-200 rounded-xl font-medium hover:bg-white/60 dark:hover:bg-white/10 transition-all disabled:opacity-50"
                  title="Kirim test notifikasi hanya ke admin"
                >
                  {sendingTest ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                </button>
              )}
            </div>

            {/* Info Box */}
            <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <p className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                <Users className="w-3 h-3" />
                Notifikasi akan dikirim ke semua pengguna aktif, termasuk admin
              </p>
            </div>
          </div>
        </div>

        {/* Preview Section */}
        {showPreview && (
          <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-6">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Preview Notifikasi
            </h3>

            <div className="space-y-4">
              <div className={`p-4 rounded-xl border ${type === 'info' ? 'bg-blue-500/10 border-blue-500/20' :
                  type === 'success' ? 'bg-green-500/10 border-green-500/20' :
                    type === 'warning' ? 'bg-yellow-500/10 border-yellow-500/20' :
                      'bg-red-500/10 border-red-500/20'
                }`}>
                <div className="flex items-start gap-3">
                  {type === 'info' && <Info className="w-5 h-5 text-blue-500" />}
                  {type === 'success' && <CheckCircle className="w-5 h-5 text-green-500" />}
                  {type === 'warning' && <AlertTriangle className="w-5 h-5 text-yellow-500" />}
                  {type === 'error' && <AlertCircle className="w-5 h-5 text-red-500" />}
                  <div className="flex-1">
                    {title && <h4 className="font-semibold text-sm">{title}</h4>}
                    {message && <p className="text-sm opacity-90 mt-1">{message}</p>}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/30 dark:border-white/10">
                <p className="text-xs text-slate-400 mb-2">Contoh tampilan di aplikasi:</p>
                <div className="bg-white/50 dark:bg-white/5 rounded-xl p-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
                      <Bell className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{title || 'Judul Notifikasi'}</p>
                      <p className="text-xs text-slate-500 mt-1">{message || 'Pesan notifikasi akan tampil di sini...'}</p>
                      <p className="text-[10px] text-slate-400 mt-2">Baru saja</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}