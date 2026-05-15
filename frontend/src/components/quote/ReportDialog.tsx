import { useState, useEffect } from "react";
import { createPortal } from "react-dom"; // <-- Tambahkan ini
import { motion, AnimatePresence } from "framer-motion";
import { X, Flag, AlertCircle, Loader2 } from "lucide-react";
import { quotesApi } from "@/api/quotes";
import { toast } from "sonner";

interface ReportDialogProps {
  quoteId: number;
  isOpen: boolean;
  onClose: () => void;
}

const REASONS = [
  {
    value: "spam",
    label: "Spam",
    description: "Konten berulang atau tidak relevan",
  },
  {
    value: "inappropriate",
    label: "Konten Tidak Pantas",
    description: "Mengandung kekerasan, kebencian, atau konten dewasa",
  },
  {
    value: "plagiarism",
    label: "Plagiarisme",
    description: "Mengambil karya orang lain tanpa izin",
  },
  {
    value: "other",
    label: "Lainnya",
    description: "Alasan lain yang tidak disebutkan di atas",
  },
];

export default function ReportDialog({
  quoteId,
  isOpen,
  onClose,
}: ReportDialogProps) {
  const [selectedReason, setSelectedReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false); // <-- Tambahkan state mounted

  // Pastikan render portal hanya terjadi di client-side
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) {
      toast.error("Pilih alasan pelaporan terlebih dahulu");
      return;
    }

    setIsSubmitting(true);
    try {
      await quotesApi.report(quoteId, {
        reason: selectedReason,
        description: description.trim() || undefined,
      });
      toast.success("Laporan terkirim! Terima kasih atas kontribusinya.");
      onClose();
      setSelectedReason("");
      setDescription("");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      if (error.response?.data?.message?.includes("already reported")) {
        toast.error("Anda sudah melaporkan quote ini sebelumnya");
      } else {
        toast.error("Gagal mengirim laporan");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Jika belum di-mount, jangan render apa-apa dulu
  if (!mounted) return null;

  // Gunakan createPortal untuk melempar dialog ke document.body
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100]"
          />

          {/* Dialog */}
          <div className="fixed inset-0 flex items-center justify-center z-[101] p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              // Tambahkan flex flex-col dan max-h-[90vh] di sini
              className="bg-white dark:bg-[#0a0f1c] w-full max-w-md rounded-2xl shadow-2xl border border-white/20 dark:border-white/10 overflow-hidden pointer-events-auto flex flex-col max-h-[90vh]"
            >
              {/* Header (Tetap di atas) */}
              <div className="px-6 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-500/20">
                    <Flag className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  </div>
                  <h3 className="font-display font-bold text-slate-800 dark:text-white">
                    Laporkan Quote
                  </h3>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body (Tambahkan overflow-y-auto agar bisa di-scroll) */}
              <form
                onSubmit={handleSubmit}
                className="p-6 space-y-6 overflow-y-auto"
              >
                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Mengapa Anda melaporkan ini?
                  </p>
                  <div className="grid gap-2">
                    {REASONS.map((reason) => (
                      <label
                        key={reason.value}
                        className={`relative flex flex-col p-3 rounded-xl border cursor-pointer transition-all ${
                          selectedReason === reason.value
                            ? "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30"
                            : "bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-indigo-200 dark:hover:border-white/20"
                        }`}
                      >
                        <input
                          type="radio"
                          name="reason"
                          value={reason.value}
                          checked={selectedReason === reason.value}
                          onChange={(e) => setSelectedReason(e.target.value)}
                          className="absolute opacity-0"
                        />
                        <span
                          className={`text-sm font-semibold ${
                            selectedReason === reason.value
                              ? "text-indigo-600 dark:text-indigo-400"
                              : "text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {reason.label}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {reason.description}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {selectedReason === "other" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Detail tambahan (opsional)
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Berikan detail lebih lanjut..."
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-400 transition-all min-h-[100px] resize-none"
                    />
                  </div>
                )}

                <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-500/5 rounded-xl border border-amber-100 dark:border-amber-500/10 flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0" />
                  <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                    Laporan Anda akan ditinjau oleh tim moderator.
                    Penyalahgunaan sistem pelaporan dapat mengakibatkan
                    pembatasan akun.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/5 rounded-xl hover:bg-slate-200 dark:hover:bg-white/10 transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !selectedReason}
                    className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-rose-600 rounded-xl hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-rose-500/20 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Kirim Laporan"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body, // <-- Target portal
  );
}
