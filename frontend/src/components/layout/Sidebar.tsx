import { Link, createSearchParams } from "react-router-dom";
import { Music, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { quotesApi } from "@/api/quotes";

export default function Sidebar() {
  const { data: trendingSongs = [], isLoading } = useQuery({
    queryKey: ["trending-songs"],
    queryFn: async () => {
      const res = await quotesApi.trendingSongs();
      return res.data.data;
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
  });

  return (
    <aside className="lg:w-80 flex-shrink-0">
      <div className="sticky top-24 space-y-6">
        {/* Trending Songs Card */}
        {(isLoading || trendingSongs.length > 0) && (
          <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-500/20">
                <Music className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="text-base font-display font-bold text-slate-800 dark:text-white">
                Lagu Trending
              </h3>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex gap-3 items-center animate-pulse"
                  >
                    <div className="w-7 h-4 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                {trendingSongs.map((song: any, i: number) => (
                  <Link
                    key={i}
                    // Gunakan createSearchParams agar string tidak terkena double-encoding
                    to={`/search?${createSearchParams({ q: song.song_title })}`}
                    // Pastikan layar otomatis scroll ke atas saat lagu diklik
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }
                    className="flex gap-3 items-center group p-2.5 -mx-2.5 rounded-xl hover:bg-white/60 dark:hover:bg-white/5 transition-all duration-200"
                  >
                    <div className="w-7 text-center flex-shrink-0">
                      <span
                        className={`text-sm font-bold ${i < 3 ? "text-amber-500" : "text-slate-400 dark:text-slate-500"}`}
                      >
                        #{i + 1}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-700 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {song.song_title}
                      </p>
                      {song.song_artist && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {song.song_artist}
                        </p>
                      )}
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 px-2.5 py-1 bg-slate-100 dark:bg-white/10 rounded-full flex-shrink-0">
                      {song.count}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Motivational Quote Card (Cocok untuk tema Lunaris) */}
        <div className="bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 rounded-2xl p-6 border border-indigo-200/30 dark:border-indigo-500/20 relative overflow-hidden shadow-lg shadow-indigo-500/5">
          <div className="absolute top-[-10px] right-[-10px] p-4 opacity-10 rotate-12">
            <Sparkles className="w-20 h-20 text-indigo-500" />
          </div>
          <div className="flex items-center gap-2 mb-3 relative z-10">
            <div className="p-1 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 shadow-md">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-wider font-bold">
              Inspirasi Hari Ini
            </p>
          </div>
          <p className="text-sm font-medium italic text-slate-700 dark:text-slate-300 leading-relaxed relative z-10">
            "Setiap kata yang kau bagikan, bisa menjadi cahaya bagi seseorang
            yang sedang gelap."
          </p>
          <div className="mt-4 pt-3 border-t border-indigo-200/50 dark:border-indigo-500/30 relative z-10">
            <p className="text-[10px] font-bold text-indigo-500/80 dark:text-indigo-400/80 text-right uppercase tracking-widest">
              — Lunaris
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
