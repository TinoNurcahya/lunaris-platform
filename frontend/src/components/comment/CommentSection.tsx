import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { commentsApi } from "@/api/comments";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import CommentForm from "./CommentForm";
import CommentList from "./CommentList";

interface CommentSectionProps {
  quoteId: number;
  commentsCount: number;
}

export default function CommentSection({ quoteId, commentsCount }: CommentSectionProps) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [deletingCommentId, setDeletingCommentId] = useState<number | null>(null);

  // Fetch Comments
  const {
    data: comments,
    isLoading: isLoadingComments,
    error: commentsError,
  } = useQuery({
    queryKey: ["comments", quoteId],
    queryFn: async () => {
      const res = await commentsApi.list(quoteId);
      return res.data.data;
    },
    enabled: !!quoteId,
  });

  // Create Comment Mutation
  const createCommentMutation = useMutation({
    mutationFn: (content: string) => commentsApi.create(quoteId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", quoteId] });
      queryClient.invalidateQueries({ queryKey: ["quote", quoteId] });
      toast.success("Komentar terkirim!");
      scrollToNewComment();
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } }
      const errorMsg = error.response?.data?.message || "Gagal mengirim komentar.";
      toast.error(errorMsg);
    },
  });

  // Delete Comment Mutation
  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => commentsApi.delete(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", quoteId] });
      queryClient.invalidateQueries({ queryKey: ["quote", quoteId] });
      toast.success("Komentar dihapus");
    },
    onError: () => {
      toast.error("Gagal menghapus komentar.");
    },
  });

  const scrollToNewComment = () => {
    setTimeout(() => {
      const lastComment = document.querySelector(".comment-item:last-child");
      lastComment?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  };

  const handleSubmitComment = async (content: string) => {
    await createCommentMutation.mutateAsync(content);
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus komentar ini?")) return;
    setDeletingCommentId(commentId);
    try {
      await deleteCommentMutation.mutateAsync(commentId);
    } finally {
      setDeletingCommentId(null);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.4 }}
      className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 overflow-hidden"
    >
      <div className="p-5 md:p-6">
        {/* Header */}
        <div className="flex items-center gap-2 mb-5 md:mb-6">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600">
            <MessageCircle className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-base md:text-lg font-display font-semibold text-slate-800 dark:text-white">
            Komentar
          </h2>
          <span className="px-2 py-0.5 text-xs rounded-full bg-white/50 dark:bg-white/10 text-slate-500 dark:text-slate-400">
            {commentsCount || 0}
          </span>
        </div>

        {/* Comment Form */}
        {isAuthenticated ? (
          <CommentForm 
            onSubmit={handleSubmitComment} 
            isPending={createCommentMutation.isPending} 
          />
        ) : (
          <div className="mb-6 p-4 bg-white/30 dark:bg-white/5 rounded-xl text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <Link
                to="/login"
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
              >
                Masuk
              </Link>{" "}
              untuk berkomentar dan berinteraksi dengan komunitas.
            </p>
          </div>
        )}

        {/* Comments List */}
        <CommentList 
          comments={comments}
          isLoading={isLoadingComments}
          deletingId={deletingCommentId}
          onDelete={handleDeleteComment}
          onRetry={() => queryClient.invalidateQueries({ queryKey: ["comments", quoteId] })}
          error={commentsError}
          isAuthenticated={isAuthenticated}
        />
      </div>
    </motion.section>
  );
}
