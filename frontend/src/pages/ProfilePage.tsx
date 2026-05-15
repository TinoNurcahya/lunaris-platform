import { useState, useRef, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  User as UserIcon,
  Star,
  Quote as QuoteIcon,
  Users,
  UserPlus,
  UserCheck,
  Settings,
  Heart,
  MessageSquare,
  ThumbsDown,
  X,
  Save,
  Sparkles,
  Calendar,
  Camera,
  Crown,
  ShieldCheck,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "@/api/users";
import { quotesApi } from "@/api/quotes";
import { profileApi } from "@/api/profile";
import { useAuthStore } from "@/stores/authStore";
import QuoteCard from "@/components/quote/QuoteCard";
import SkeletonQuoteCard from "@/components/ui/SkeletonQuoteCard";
import { toast } from "sonner";
import type { User, Quote, PaginatedResponse } from "@/types";
import { formatRelativeTime } from "@/lib/utils";
import AnimatedCounter from "@/components/common/AnimatedCounter";
import SEO from "@/components/common/SEO";

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated, setUser } = useAuthStore();

  const [activeTab, setActiveTab] = useState<"my" | "liked" | "disliked" | "commented">("my");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const { scrollY } = useScroll();
  const coverY = useTransform(scrollY, [0, 300], [0, 150]);
  const coverScale = useTransform(scrollY, [-150, 0], [1.2, 1]);

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingQuotes, setIsLoadingQuotes] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Fetch Profile
  const { data: profile, isLoading: isLoadingProfile } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const res = await usersApi.show(userId);
      return res.data.user;
    },
    enabled: !!userId,
  });

  // Fetch Quotes effect
  useEffect(() => {
    const fetchProfileQuotes = async () => {
      if (page === 1) setIsLoadingQuotes(true);
      else setIsLoadingMore(true);

      try {
        let res;
        const params = { user_id: userId, page };
        
        if (activeTab === "my") res = await quotesApi.list(params);
        else if (activeTab === "liked") res = await profileApi.getLiked(userId, page);
        else if (activeTab === "disliked") res = await profileApi.getDisliked(userId, page);
        else res = await profileApi.getCommented(userId, page);

        const newQuotes = res.data.data;
        if (page === 1) {
          setQuotes(newQuotes);
        } else {
          setQuotes((prev) => [...prev, ...newQuotes]);
        }
        
        setHasMore(res.data.meta.current_page < res.data.meta.last_page);
      } catch (error) {
        console.error("Failed to fetch profile quotes:", error);
      } finally {
        setIsLoadingQuotes(false);
        setIsLoadingMore(false);
      }
    };

    if (userId) {
      fetchProfileQuotes();
    }
  }, [userId, activeTab, page]);

  // Reset page when tab changes
  const handleTabChange = (tabId: "my" | "liked" | "disliked" | "commented") => {
    setActiveTab(tabId);
    setPage(1);
  };

  const loadMore = () => {
    if (!isLoadingMore && hasMore) {
      setPage((prev) => prev + 1);
    }
  };

  const followMutation = useMutation({
    mutationFn: () =>
      profile?.is_following
        ? usersApi.unfollow(userId)
        : usersApi.follow(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", userId] });
      toast.success(
        profile?.is_following ? "Berhenti mengikuti" : "Berhasil mengikuti",
      );
    },
  });

  if (isLoadingProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500/20 dark:bg-indigo-600/30 rounded-full blur-[60px]" />
          <div className="flex flex-col items-center gap-4 relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-3 border-indigo-500/30 border-t-indigo-600 dark:border-indigo-400/30 dark:border-t-indigo-500 rounded-full"
            />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Memuat profil...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] flex items-center justify-center">
        <div className="text-center py-20 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-12">
          <UserIcon className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            User tidak ditemukan.
          </p>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.id;
  const canEdit = isOwnProfile || currentUser?.role === "admin";

  // Penanda eksklusif untuk UI Admin
  const isAdminProfile = profile.role === "admin";

  const tabs = [
    { id: "my", label: "Quote Saya", icon: QuoteIcon },
    { id: "liked", label: "Disukai", icon: Heart },
    { id: "disliked", label: "Tidak Disukai", icon: ThumbsDown },
    { id: "commented", label: "Komentar Saya", icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914] transition-colors duration-700">
      <SEO
        title={`${profile.name} (@${profile.username})`}
        description={profile.bio || `Lihat inspirasi dan koleksi quote dari ${profile.name} di Lunaris.`}
        image={profile.avatar_url || "/og-image.png"}
        url={window.location.href}
      />
      {/* Background Glow */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-400/8 dark:bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-cyan-400/6 dark:bg-cyan-500/8 rounded-full blur-[90px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Profile Header - Premium Glassmorphism with Admin Variant */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`relative overflow-hidden rounded-2xl bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl border shadow-xl transition-all ${
            isAdminProfile
              ? "border-amber-300/50 dark:border-amber-500/30 shadow-amber-500/5 dark:shadow-amber-500/10"
              : "border-white/50 dark:border-white/10"
          }`}
        >
          {/* Cover Gradient with Parallax Effect */}
          <motion.div
            style={{ y: coverY, scale: coverScale }}
            className={`absolute top-0 left-0 w-full h-32 origin-top ${
              isAdminProfile
                ? "bg-gradient-to-r from-amber-500/30 via-orange-500/20 to-rose-500/30 dark:from-amber-600/30 dark:via-orange-600/20 dark:to-rose-600/30"
                : "bg-gradient-to-r from-indigo-500/20 via-cyan-500/20 to-purple-500/20"
            }`}
          />

          <div className="relative z-10 p-6 md:p-8 pt-16 md:pt-20">
            <div className="flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
              {/* Avatar */}
              <div className="relative">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className={`w-28 h-28 rounded-full object-cover shadow-xl ring-4 ${
                      isAdminProfile
                        ? "ring-amber-400/70 dark:ring-amber-500/70"
                        : "ring-white/50 dark:ring-white/10"
                    }`}
                  />
                ) : (
                  <div
                    className={`w-28 h-28 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-xl ring-4 ${
                      isAdminProfile
                        ? "bg-gradient-to-br from-amber-400 to-orange-500 ring-amber-400/70 dark:ring-amber-500/70"
                        : "bg-gradient-to-br from-indigo-500 to-cyan-500 ring-white/50 dark:ring-white/10"
                    }`}
                  >
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                )}

                {/* Admin Crown or Level Sparkles */}
                {isAdminProfile ? (
                  <div className="absolute -top-3 -right-3 p-1.5 bg-gradient-to-br from-amber-300 to-orange-500 rounded-full shadow-lg shadow-amber-500/40 ring-2 ring-white dark:ring-[#0a0f1c]">
                    <Crown className="w-5 h-5 text-white" />
                  </div>
                ) : profile.level >= 10 ? (
                  <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-yellow-500" />
                ) : null}
              </div>

              <div className="flex-1 w-full mt-2 md:mt-0">
                <div className="flex flex-col md:flex-row md:justify-between items-center md:items-start gap-4">
                  <div>
                    {/* Name & Admin Badge */}
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                      <h1
                        className={`text-2xl md:text-3xl font-display font-bold ${
                          isAdminProfile
                            ? "bg-gradient-to-r from-amber-600 to-orange-500 dark:from-amber-400 dark:to-orange-300 bg-clip-text text-transparent"
                            : "text-slate-800 dark:text-white"
                        }`}
                      >
                        {profile.name}
                      </h1>

                      {isAdminProfile && (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-500/20 dark:to-orange-500/20 border border-amber-300/50 dark:border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold uppercase tracking-wider shadow-sm">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Admin
                        </span>
                      )}
                    </div>

                    <p className="text-indigo-600 dark:text-indigo-400 font-medium mt-1">
                      @{profile.username}
                    </p>
                    {profile.created_at && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 flex items-center justify-center md:justify-start gap-1">
                        <Calendar className="w-3 h-3" />
                        Bergabung {formatRelativeTime(profile.created_at)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Tombol Follow */}
                    {!isOwnProfile && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          if (!isAuthenticated) {
                            toast.error(
                              "Silakan login untuk mengikuti pengguna ini",
                            );
                            navigate("/login");
                            return;
                          }
                          followMutation.mutate();
                        }}
                        disabled={followMutation.isPending}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                          profile.is_following
                            ? "bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                            : "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md hover:shadow-lg"
                        }`}
                      >
                        {profile.is_following ? (
                          <>
                            <UserCheck className="w-4 h-4" /> Mengikuti
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4" /> Ikuti
                          </>
                        )}
                      </motion.button>
                    )}

                    {/* Tombol Edit */}
                    {canEdit && (
                      <button
                        onClick={() => setIsEditModalOpen(true)}
                        className={`flex items-center gap-2 px-5 py-2.5 backdrop-blur-sm border rounded-full text-sm font-medium transition-all ${
                          isAdminProfile
                            ? "bg-amber-50/50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-500/20"
                            : "bg-white/40 dark:bg-white/5 border-white/50 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10"
                        }`}
                      >
                        <Settings className="w-4 h-4" />
                        {isOwnProfile ? "Edit Profil" : "Edit User"}
                      </button>
                    )}
                  </div>
                </div>

                {profile.bio && (
                  <p className="mt-4 text-slate-600 dark:text-slate-300 text-sm leading-relaxed max-w-2xl mx-auto md:mx-0">
                    {profile.bio}
                  </p>
                )}

                {/* Stats */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 mt-6 pt-5 border-t border-white/30 dark:border-white/10">
                  <div className="text-center">
                    <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                      Level
                    </div>
                    <span className="font-display font-bold text-xl text-slate-800 dark:text-white">
                      <AnimatedCounter value={profile.level} />
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-1">
                      (<AnimatedCounter value={profile.xp} /> XP)
                    </span>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <QuoteIcon className="w-3.5 h-3.5 text-indigo-500" />
                      Quotes
                    </div>
                    <span className="font-display font-bold text-xl text-slate-800 dark:text-white">
                      <AnimatedCounter value={profile.quotes_count} />
                    </span>
                  </div>

                  <Link
                    to={`/user/${profile.id}/followers`}
                    className="text-center group cursor-pointer"
                  >
                    <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      <Users className="w-3.5 h-3.5 text-cyan-500 group-hover:text-indigo-500" />
                      Pengikut
                    </div>
                    <span className="font-display font-bold text-xl text-slate-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      <AnimatedCounter value={profile.followers_count} />
                    </span>
                  </Link>

                  <Link
                    to={`/user/${profile.id}/following`}
                    className="text-center group cursor-pointer"
                  >
                    <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      <Users className="w-3.5 h-3.5 text-purple-500 group-hover:text-indigo-500" />
                      Mengikuti
                    </div>
                    <span className="font-display font-bold text-xl text-slate-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      <AnimatedCounter value={profile.following_count} />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs Section */}
        <div className="space-y-6">
          <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleTabChange(tab.id as any)}
                className={`relative flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                  activeTab === tab.id
                    ? "text-white"
                    : "bg-white/40 dark:bg-white/5 backdrop-blur-sm border border-white/50 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <tab.icon className="w-4 h-4 z-10" />
                <span className="z-10">{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activePill"
                    className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-full -z-10 shadow-md"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {isLoadingQuotes && page === 1 ? (
                <div className="grid gap-6 md:grid-cols-2">
                  {[1, 2, 3, 4].map((i) => (
                    <SkeletonQuoteCard key={i} />
                  ))}
                </div>
              ) : (
                <>
                  {quotes && quotes.length > 0 ? (
                    <div className="space-y-8">
                      <motion.div className="grid gap-6 md:grid-cols-2" layout>
                        <AnimatePresence mode="popLayout">
                          {quotes.map((q, i) => (
                            <motion.div
                              key={q.id}
                              layout
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9, x: -20 }}
                              transition={{
                                delay: i < 6 ? Math.min(i * 0.05, 0.3) : 0,
                                layout: { type: "spring", stiffness: 300, damping: 30 },
                              }}
                            >
                              <QuoteCard quote={q} />
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </motion.div>

                      {/* Load More Button */}
                      {hasMore && (
                        <div className="flex justify-center pt-4">
                          <button
                            onClick={loadMore}
                            disabled={isLoadingMore}
                            className="relative group px-8 py-3 bg-white dark:bg-white/5 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-300 disabled:opacity-50"
                          >
                            {isLoadingMore ? (
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                <span>Memuat...</span>
                              </div>
                            ) : (
                              "Muat Lebih Banyak"
                            )}
                          </button>
                        </div>
                      )}

                      {!hasMore && quotes.length > 6 && (
                        <div className="text-center py-6">
                          <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
                            ✨ Kamu sudah melihat semua data di tab ini ✨
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-16 bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10">
                      <div className="w-16 h-16 rounded-full bg-white/50 dark:bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <QuoteIcon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
                      </div>
                      <p className="text-slate-500 dark:text-slate-400">
                        {activeTab === "my"
                          ? "Belum ada quote yang diposting."
                          : activeTab === "liked"
                            ? "Belum menyukai quote apapun."
                            : activeTab === "disliked"
                              ? "Belum memberikan dislike."
                              : "Belum ada komentar."}
                      </p>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={profile}
        onUpdate={(updatedUser) => {
          queryClient.invalidateQueries({ queryKey: ["profile", userId] });
          queryClient.invalidateQueries({ queryKey: ["quotes"] });
          if (currentUser?.id === updatedUser.id) setUser(updatedUser);
        }}
      />
    </div>
  );
}

// Edit Profile Modal with Glassmorphism
function EditProfileModal({
  isOpen,
  onClose,
  user,
  onUpdate,
}: {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onUpdate: (u: User) => void;
}) {
  const { user: currentUser } = useAuthStore();
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio || "");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(user.avatar_url);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: (formData: FormData) => {
      if (currentUser?.role === "admin" && currentUser.id !== user.id) {
        return usersApi.update(user.id, formData);
      }
      return profileApi.update(formData);
    },
    onSuccess: (res) => {
      toast.success("Profil berhasil diperbarui!");
      onUpdate(res.data.user);
      onClose();
    },
    onError: (err: any) => {
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors)[0] as string[];
        toast.error(firstError[0] || "Gagal memperbarui profil.");
      } else {
        toast.error(err.response?.data?.message || "Gagal memperbarui profil.");
      }
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Ukuran file maksimal 2MB");
        return;
      }
      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", name);
    formData.append("username", username);
    formData.append("bio", bio);
    if (avatar) {
      formData.append("avatar", avatar);
    }
    mutation.mutate(formData);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md bg-white/80 dark:bg-[#0a0f1c]/90 backdrop-blur-2xl rounded-2xl border border-white/60 dark:border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

            <div className="p-6 md:p-8 overflow-y-auto max-h-[90vh]">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-display font-bold text-slate-800 dark:text-white">
                  {currentUser?.id === user.id
                    ? "Edit Profil"
                    : `Edit Profil ${user.name}`}
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Avatar Edit */}
                <div className="flex flex-col items-center">
                  <div
                    className="relative group cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {preview ? (
                      <img
                        src={preview}
                        alt="Preview"
                        className="w-24 h-24 rounded-full object-cover ring-4 ring-indigo-500/30 group-hover:ring-indigo-500/50 transition-all"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-indigo-500/10 flex items-center justify-center ring-4 ring-indigo-500/30 group-hover:ring-indigo-500/50 transition-all">
                        <UserIcon className="w-10 h-10 text-indigo-500" />
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    Klik untuk ganti foto
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    Nama Lengkap
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-all"
                    placeholder="Nama Anda"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    Username
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500 font-medium">
                      @
                    </span>
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-8 pr-4 py-3 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-all"
                      placeholder="username"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    Bio
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-all resize-none min-h-[100px]"
                    placeholder="Ceritakan sedikit tentang Anda..."
                    rows={4}
                  />
                  <p className="text-right text-xs text-slate-400">
                    {bio.length}/200 karakter
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-3 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl text-slate-700 dark:text-slate-200 font-medium hover:bg-white/60 dark:hover:bg-white/10 transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-medium transition-all hover:shadow-md disabled:opacity-50"
                  >
                    {mutation.isPending ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                      />
                    ) : (
                      <>
                        <Save className="w-4 h-4" /> Simpan
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
