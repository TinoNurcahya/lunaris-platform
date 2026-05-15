import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Music,
  Calendar,
  User,
  Quote as QuoteIcon,
  Share2,
} from "lucide-react";
import { Link } from "react-router-dom";
import UserAvatar from "@/components/common/UserAvatar";
import CategoryBadge from "@/components/common/CategoryBadge";
import { formatRelativeTime } from "@/lib/utils";
import type { Quote } from "@/types";
import VoteButtons from "@/components/quote/VoteButtons";
import ShareMenu from "@/components/quote/ShareMenu";

interface QuoteDetailProps {
  quote: Quote;
}

export default function QuoteDetail({ quote }: QuoteDetailProps) {
  const [showShare, setShowShare] = useState(false);
  const shareButtonRef = useRef<HTMLDivElement>(null);

  // Tutup dropdown jika klik di luar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        shareButtonRef.current &&
        !shareButtonRef.current.contains(event.target as Node)
      ) {
        setShowShare(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="space-y-6">
      {/* Main Content Area */}
      <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-3xl border border-white/40 dark:border-white/10 overflow-hidden shadow-sm">
        {/* Quote Visual Section */}
        <div
          className="relative min-h-[300px] flex items-center justify-center p-8 md:p-12 text-center"
          style={{ backgroundColor: quote.bg_color || "#1a1a2e" }}
        >
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent)]" />
          </div>
          <div className="relative z-10 space-y-6 max-w-2xl">
            <QuoteIcon className="w-10 h-10 text-white/20 mx-auto" />
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-sans font-medium text-white leading-tight">
              &ldquo;{quote.content}&rdquo;
            </h1>
            <div className="h-1 w-20 bg-white/20 mx-auto rounded-full" />
          </div>
        </div>

        {/* Info Section */}
        <div className="p-6 md:p-8 space-y-8">
          {/* Meta Info: Category & Tags + Vote & Share */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {quote.category && <CategoryBadge category={quote.category} />}
              {quote.tags?.map((tag) => (
                <Link
                  key={tag.id}
                  to={`/search?tag=${tag.slug}`}
                  className="px-4 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 text-sm hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:text-indigo-600 transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>

            {/* Kanan: Vote + Share */}
            <div className="flex items-center gap-3">
              <VoteButtons
                quoteId={quote.id}
                initialLikes={quote.likes_count}
                initialDislikes={quote.dislikes_count}
                initialUserVote={quote.user_vote}
              />

              {/* Tombol Share dengan dropdown */}
              <div className="relative" ref={shareButtonRef}>
                <button
                  onClick={() => setShowShare(!showShare)}
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-white/40 dark:bg-white/5 rounded-xl border border-white/50 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/10 transition-all"
                  title="Bagikan quote"
                >
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Bagikan</span>
                </button>

                {showShare && (
                  <div className="absolute z-[9999] top-full right-0 mt-2">
                    <ShareMenu
                      quoteId={quote.id}
                      quoteContent={quote.content}
                      isOpen={true}
                      onClose={() => setShowShare(false)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Song Information Section */}
          {(quote.song_title || quote.spotify_url) && (
            <div className="bg-slate-50 dark:bg-white/5 rounded-2xl p-6 border border-slate-200/50 dark:border-white/5">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-500/20">
                  <Music className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                    Musik Terkait
                  </h3>
                  <p className="text-xs text-slate-500">
                    Inspirasi dari nada dan lirik
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {quote.song_title && (
                  <div className="space-y-2">
                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                      {quote.song_title}
                      {quote.song_artist && (
                        <span className="text-slate-500 font-normal">
                          {" "}
                          — {quote.song_artist}
                        </span>
                      )}
                    </p>
                    {quote.song_lyric_snippet && (
                      <p className="text-slate-600 dark:text-slate-400 italic text-sm border-l-2 border-indigo-200 dark:border-indigo-500/30 pl-4 py-1">
                        &ldquo;{quote.song_lyric_snippet}&rdquo;
                      </p>
                    )}
                  </div>
                )}

                {quote.spotify_url && (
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
                    className="rounded-xl shadow-sm bg-white dark:bg-black/20"
                    title="Spotify"
                  />
                )}
              </div>
            </div>
          )}

          {/* Author Info & Date */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-white/5">
            <div className="flex items-center gap-4">
              <Link to={`/user/${quote.user?.id}`}>
                <UserAvatar
                  user={quote.user}
                  className="w-12 h-12 shadow-lg hover:scale-105 transition-transform"
                />
              </Link>
              <div>
                <Link
                  to={`/user/${quote.user?.id}`}
                  className="font-bold text-slate-800 dark:text-slate-100 hover:text-indigo-600 transition-colors"
                >
                  {quote.user?.name}
                </Link>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatRelativeTime(quote.created_at)}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {quote.user?.xp || 0} XP
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
