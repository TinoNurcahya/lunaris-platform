import { motion, AnimatePresence, useMotionValue, useMotionTemplate } from "framer-motion";
import {
  MessageCircle,
  Bookmark,
  Share2,
  Music,
  Flag,
  MoreHorizontal,
  Edit,
  Trash,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { quotesApi } from "@/api/quotes";
import { formatRelativeTime } from "@/lib/utils";
import type { Quote } from "@/types";
import { toast } from "sonner";
import UserAvatar from "@/components/common/UserAvatar";
import CategoryBadge from "@/components/common/CategoryBadge";
import VoteButtons from "@/components/quote/VoteButtons";
import ShareMenu from "@/components/quote/ShareMenu";
import ReportDialog from "@/components/quote/ReportDialog";

interface Props {
  quote: Quote;
  onVoteUpdate?: (
    id: number,
    d: {
      likes_count: number;
      dislikes_count: number;
      user_vote: string | null;
    },
  ) => void;
  onBookmarkUpdate?: (quoteId: number, isBookmarked: boolean) => void;
  onDelete?: (id: number) => void;
}

export default function QuoteCard({
  quote,
  onVoteUpdate,
  onBookmarkUpdate,
  onDelete,
}: Props) {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [bk, setBk] = useState(quote.is_bookmarked ?? false);
  const [menu, setMenu] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const shareRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({
    currentTarget,
    clientX,
    clientY,
  }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  const background = useMotionTemplate`
    radial-gradient(
      650px circle at ${mouseX}px ${mouseY}px,
      rgba(99, 102, 241, 0.15),
      transparent 80%
    )
  `;

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenu(false);
      }
      if (
        shareRef.current &&
        !shareRef.current.contains(event.target as Node)
      ) {
        setShowShare(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleBookmark = async () => {
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu");
      navigate("/login");
      return;
    }
    try {
      if (bk) {
        await quotesApi.removeBookmark(quote.id);
        setBk(false);
        toast.success("Dihapus dari koleksi");
        onBookmarkUpdate?.(quote.id, false);
      } else {
        await quotesApi.bookmark(quote.id);
        setBk(true);
        toast.success("Disimpan ke koleksi!");
        onBookmarkUpdate?.(quote.id, true);
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(
        error.response?.data?.message || "Gagal memperbarui bookmark",
      );
    }
  };

  const report = () => {
    setMenu(false);
    if (!isAuthenticated) {
      toast.error("Silakan login terlebih dahulu");
      navigate("/login");
      return;
    }
    setShowReport(true);
  };

  const handleDelete = async () => {
    setMenu(false);
    if (!window.confirm("Apakah Anda yakin ingin menghapus quote ini?")) return;

    try {
      await quotesApi.delete(quote.id);
      toast.success("Quote berhasil dihapus");
      onDelete?.(quote.id);
    } catch {
      toast.error("Gagal menghapus quote");
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
      onMouseMove={handleMouseMove}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.5}
      onDragEnd={(_e, info) => {
        if (info.offset.x > 100) {
          toggleBookmark();
        } else if (info.offset.x < -100) {
          setMenu(true);
        }
      }}
      className="group relative transition-all duration-300 touch-none"
    >
      {/* Ambient Glow (Outside the clipping area) */}
      <motion.div
        className="absolute inset-0 blur-3xl opacity-0 group-hover:opacity-40 dark:group-hover:opacity-20 transition-all duration-500 rounded-2xl"
        style={{ backgroundColor: quote.category?.color || "#6366f1" }}
        whileHover={{ scale: 1.1 }}
      />

      {/* Main Card Content (With clipping) */}
      <div className="relative h-full w-full bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/40 dark:border-white/10 hover:border-indigo-300/50 dark:hover:border-indigo-500/30 transition-all duration-300 hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_8px_32px_rgba(79,70,229,0.1)]">
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition duration-300"
          style={{ background }}
        />
      {/* Status Badge (for owner/admin) */}
      {(user?.id === quote.user_id || user?.role === "admin") &&
        quote.status &&
        quote.status !== "approved" && (
          <div
            className={`absolute top-4 right-4 z-20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              quote.status === "pending"
                ? "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
                : "bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400"
            }`}
          >
            {quote.status}
          </div>
        )}

      {/* Main Content */}
      <Link to={`/quote/${quote.id}`} className="block p-5 md:p-6">
        {/* Category Badge */}
        {quote.category && (
          <div className="mb-4">
            <CategoryBadge category={quote.category} clickable={false} />
          </div>
        )}

        {/* Quote Content */}
        <blockquote className="text-lg md:text-xl font-sans leading-relaxed mb-4 text-slate-800 dark:text-slate-100">
          &ldquo;{quote.content}&rdquo;
        </blockquote>

        {/* Song Info */}
        {(quote.song_title || quote.spotify_url) && (
          <div className="flex flex-col gap-3 p-4 bg-white/30 dark:bg-white/5 rounded-xl border border-white/30 dark:border-white/5 mt-3">
            {quote.song_title && (
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20">
                  <Music className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {quote.song_title}
                    {quote.song_artist && (
                      <span className="text-slate-500 dark:text-slate-400 font-normal">
                        {" "}
                        — {quote.song_artist}
                      </span>
                    )}
                  </p>
                  {quote.song_lyric_snippet && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 italic mt-1 line-clamp-2">
                      ♪ {quote.song_lyric_snippet}
                    </p>
                  )}
                </div>
              </div>
            )}
            {quote.spotify_url && quote.spotify_url.includes("spotify.com") && (
              <iframe
                src={
                  quote.spotify_url.includes("/embed/")
                    ? quote.spotify_url
                    : quote.spotify_url.replace(
                        "spotify.com/",
                        "spotify.com/embed/",
                      )
                }
                width="100%"
                height="80"
                frameBorder="0"
                allow="encrypted-media"
                className="rounded-lg shadow-sm"
                title={`Spotify - ${quote.song_title || "Audio"}`}
              />
            )}
          </div>
        )}
      </Link>

      {/* User Info */}
      <div className="px-5 md:px-6 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to={`/user/${quote.user?.id}`} className="group/avatar">
            <UserAvatar
              user={quote.user}
              className="w-9 h-9 shadow-md group-hover/avatar:scale-110 transition-transform"
            />
          </Link>
          <div>
            <Link
              to={`/user/${quote.user?.id}`}
              className="text-sm font-semibold text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {quote.user?.name}
            </Link>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {formatRelativeTime(quote.created_at)}
            </p>
          </div>
        </div>

        {/* Tags */}
        {quote.tags && quote.tags.length > 0 && (
          <div className="hidden sm:flex items-center gap-2">
            {quote.tags.slice(0, 2).map((tag) => (
              <Link
                key={tag.id}
                to={`/search?tag=${tag.slug}`}
                className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
              >
                #{tag.name}
              </Link>
            ))}
            {quote.tags.length > 2 && (
              <span className="text-xs text-slate-400">
                +{quote.tags.length - 2}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="px-5 md:px-6 pb-4 flex items-center justify-between border-t border-white/30 dark:border-white/5 pt-3">
        <div className="flex items-center gap-1">
          <VoteButtons
            quoteId={quote.id}
            initialLikes={quote.likes_count}
            initialDislikes={quote.dislikes_count}
            initialUserVote={quote.user_vote}
            onVoteUpdate={(data) => onVoteUpdate?.(quote.id, data)}
          />

          {/* Comments Button */}
          <Link
            to={`/quote/${quote.id}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/5 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="font-medium">{quote.comments_count}</span>
          </Link>
        </div>

        <div className="flex items-center gap-1">
          {/* Bookmark Button */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={toggleBookmark}
            className={`p-2 rounded-full transition-all ${
              bk
                ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10"
                : "text-slate-400 dark:text-slate-500 hover:bg-white/50 dark:hover:bg-white/5"
            }`}
          >
            <Bookmark className="w-4 h-4" fill={bk ? "currentColor" : "none"} />
          </motion.button>

          {/* Share Button */}
          <div className="relative" ref={shareRef}>
            <button
              onClick={() => setShowShare(!showShare)}
              className={`p-2 rounded-full transition-all ${
                showShare
                  ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10"
                  : "text-slate-400 dark:text-slate-500 hover:bg-white/50 dark:hover:bg-white/5"
              }`}
            >
              <Share2 className="w-4 h-4" />
            </button>
            <ShareMenu
              quoteId={quote.id}
              quoteContent={quote.content}
              isOpen={showShare}
              onClose={() => setShowShare(false)}
            />
          </div>

          {/* More Menu */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenu(!menu)}
              className="p-2 rounded-full text-slate-400 dark:text-slate-500 hover:bg-white/50 dark:hover:bg-white/5 transition-all"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            <AnimatePresence>
              {menu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 bottom-full mb-2 w-48 py-1 bg-white/90 dark:bg-[#0a0f1c]/90 backdrop-blur-xl rounded-xl border border-white/40 dark:border-white/10 shadow-xl z-10 overflow-hidden"
                >
                  {(user?.id === quote.user_id || user?.role === "admin") && (
                    <>
                      <button
                        onClick={() => {
                          setMenu(false);
                          navigate(`/quote/${quote.id}/edit`);
                        }}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/5 transition-colors w-full text-left"
                      >
                        <Edit className="w-4 h-4" />
                        Edit Quote
                      </button>
                      <button
                        onClick={handleDelete}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors w-full text-left"
                      >
                        <Trash className="w-4 h-4" />
                        Hapus Quote
                      </button>
                      <div className="h-px bg-slate-200/50 dark:bg-white/5 my-1" />
                    </>
                  )}
                  <button
                    onClick={report}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/5 transition-colors w-full text-left"
                  >
                    <Flag className="w-4 h-4" />
                    Laporkan Quote
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>

    <ReportDialog
        quoteId={quote.id}
        isOpen={showReport}
        onClose={() => setShowReport(false)}
      />
    </motion.article>
  );
}
