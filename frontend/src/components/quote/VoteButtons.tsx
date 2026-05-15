import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { quotesApi } from "@/api/quotes";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

interface VoteButtonsProps {
  quoteId: number;
  initialLikes: number;
  initialDislikes: number;
  initialUserVote: string | null | undefined;
  onVoteUpdate?: (data: {
    likes_count: number;
    dislikes_count: number;
    user_vote: string | null;
  }) => void;
}

export default function VoteButtons({
  quoteId,
  initialLikes,
  initialDislikes,
  initialUserVote,
  onVoteUpdate,
}: VoteButtonsProps) {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  // State lokal untuk Optimistic UI
  const [userVote, setUserVote] = useState<string | null | undefined>(
    initialUserVote,
  );
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [showBurst, setShowBurst] = useState(false);

  // Sync state jika props dari atas berubah (misal ganti halaman)
  useEffect(() => {
    setLikes(initialLikes);
    setDislikes(initialDislikes);
    setUserVote(initialUserVote);
  }, [initialLikes, initialDislikes, initialUserVote]);

  const mutation = useMutation({
    mutationFn: (type: "like" | "dislike") => quotesApi.vote(quoteId, type),
    onMutate: async (type) => {
      // 1. Simpan state sebelum diubah (untuk kebutuhan Rollback)
      const previousState = { likes, dislikes, userVote };

      // 2. Kalkulasi perubahan UI secara instan (0ms delay)
      let newLikes = likes;
      let newDislikes = dislikes;
      let newUserVote: string | null = type;

      if (userVote === type) {
        // Jika menekan tombol yang sama (Batal Vote)
        if (type === "like") newLikes--;
        else newDislikes--;
        newUserVote = null;
      } else {
        // Jika Vote baru atau pindah haluan (Dislike -> Like)
        if (type === "like") {
          newLikes++;
          if (userVote === "dislike") newDislikes--;
        } else {
          newDislikes++;
          if (userVote === "like") newLikes--;
        }
      }

      // 3. Update UI Lokal Seketika
      setLikes(newLikes);
      setDislikes(newDislikes);
      setUserVote(newUserVote);

      // 4. Trigger animasi partikel meledak jika melakukan "Like"
      if (type === "like" && newUserVote === "like") {
        setShowBurst(true);
        setTimeout(() => setShowBurst(false), 600);
      }

      return { previousState };
    },
    onError: (err: any, _type, context) => {
      // Rollback ke state awal jika API gagal
      if (context?.previousState) {
        setLikes(context.previousState.likes);
        setDislikes(context.previousState.dislikes);
        setUserVote(context.previousState.userVote);
      }

      // Tangani error 429 secara spesifik agar user paham
      if (err.response?.status === 429) {
        toast.error(
          "Terlalu cepat! Tunggu sebentar sebelum memberikan reaksi lagi.",
        );
      } else {
        toast.error(err.response?.data?.message || "Gagal memberikan vote");
      }
    },
    onSuccess: (res: any) => {
      // Pastikan data terakhir benar-benar sinkron dengan *database* server
      const { data } = res;
      setLikes(data.likes_count);
      setDislikes(data.dislikes_count);
      setUserVote(data.user_vote);
      onVoteUpdate?.(data);
    },
    // PERHATIAN: onSettled berisi invalidateQueries DIHAPUS
    // agar tidak me-refresh seluruh daftar quote secara membabi buta!
  });

  const handleVote = (type: "like" | "dislike") => {
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu");
      navigate("/login");
      return;
    }
    mutation.mutate(type);
  };

  return (
    <div className="flex items-center gap-1">
      {/* Like Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => handleVote("like")}
        disabled={mutation.isPending}
        className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all ${
          userVote === "like"
            ? "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400"
            : "hover:bg-white/50 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400"
        }`}
      >
        <AnimatePresence>
          {showBurst && (
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ x: "-50%", y: "-50%", scale: 1, opacity: 1 }}
                  animate={{
                    x: `calc(-50% + ${Math.cos(i * 45 * (Math.PI / 180)) * 35}px)`,
                    y: `calc(-50% + ${Math.sin(i * 45 * (Math.PI / 180)) * 35}px)`,
                    scale: 0,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-indigo-500 dark:bg-indigo-400 rounded-full"
                />
              ))}
            </div>
          )}
        </AnimatePresence>
        <ThumbsUp
          className={`w-4 h-4 relative z-10 ${userVote === "like" ? "fill-current" : ""}`}
        />
        <span className="font-medium relative z-10">{likes}</span>
      </motion.button>

      {/* Dislike Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => handleVote("dislike")}
        disabled={mutation.isPending}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all ${
          userVote === "dislike"
            ? "bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400"
            : "hover:bg-white/50 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400"
        }`}
      >
        <ThumbsDown
          className={`w-4 h-4 ${userVote === "dislike" ? "fill-current" : ""}`}
        />
        <span className="font-medium">{dislikes}</span>
      </motion.button>
    </div>
  );
}
