import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Quote as QuoteIcon,
  Tag as TagIcon,
  Music,
  Palette,
  Plus,
  X,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@/types";

// Schema dengan tipe yang tepat
const quoteSchema = z.object({
  content: z
    .string()
    .min(1, "Quote tidak boleh kosong")
    .max(500, "Maksimal 500 karakter"),
  category_id: z.number().min(1, "Pilih kategori terlebih dahulu"),
  song_title: z.string().optional().default(""),
  song_artist: z.string().optional().default(""),
  song_lyric_snippet: z.string().optional().default(""),
  spotify_url: z
    .string()
    .url("URL Spotify tidak valid")
    .or(z.literal(""))
    .optional()
    .default(""),
  bg_color: z.string().default("#1a1a2e"),
  tags: z.array(z.string()).max(5, "Maksimal 5 tag").default([]),
});

export type QuoteFormData = z.infer<typeof quoteSchema>;

const BG_COLORS = [
  { value: "#1a1a2e", label: "Deep Navy" },
  { value: "#16213e", label: "Dark Blue" },
  { value: "#0f3460", label: "Ocean" },
  { value: "#1b1b3a", label: "Purple Navy" },
  { value: "#2d1b69", label: "Deep Purple" },
  { value: "#1a0a2e", label: "Dark Violet" },
  { value: "#0d1b2a", label: "Midnight" },
  { value: "#2b2d42", label: "Slate" },
];

interface QuoteFormProps {
  initialData?: QuoteFormData;
  categories: Category[];
  onSubmit: (data: QuoteFormData) => Promise<void>;
  loading: boolean;
  submitText: string;
  error?: string;
}

export default function QuoteForm({
  initialData,
  categories,
  onSubmit,
  loading,
  submitText,
  error: serverError,
}: QuoteFormProps) {
  const [tagInput, setTagInput] = useState("");

  // Default values yang benar dengan merging
  const defaultValues: QuoteFormData = {
    content: initialData?.content || "",
    category_id: initialData?.category_id || 0,
    song_title: initialData?.song_title || "",
    song_artist: initialData?.song_artist || "",
    song_lyric_snippet: initialData?.song_lyric_snippet || "",
    spotify_url: initialData?.spotify_url || "",
    bg_color: initialData?.bg_color || "#1a1a2e",
    tags: initialData?.tags || [],
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<QuoteFormData>({
    resolver: zodResolver(quoteSchema),
    defaultValues,
  });

  const currentTags = watch("tags") || [];
  const currentCategoryId = watch("category_id");
  const currentBgColor = watch("bg_color");
  const contentValue = watch("content") || "";

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "");
    if (t && currentTags.length < 5 && !currentTags.includes(t)) {
      setValue("tags", [...currentTags, t]);
      setTagInput("");
    } else if (currentTags.length >= 5) {
      toast.warning("Maksimal 5 tag");
    }
  };

  const removeTag = (tag: string) => {
    setValue(
      "tags",
      currentTags.filter((t) => t !== tag),
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <AnimatePresence>
        {(serverError || Object.keys(errors).length > 0) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-3 p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <div className="text-sm">
              {serverError ||
                errors.content?.message ||
                errors.category_id?.message ||
                errors.spotify_url?.message ||
                "Periksa kembali formulir Anda"}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content field */}
      <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/40 dark:border-white/10 overflow-hidden transition-all duration-300 shadow-sm">
        <div className="p-5 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <QuoteIcon className="w-5 h-5 text-indigo-500" />
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Quote *
            </label>
          </div>
          <textarea
            {...register("content")}
            rows={5}
            maxLength={500}
            className={`w-full px-4 py-3 bg-white/50 dark:bg-white/5 border rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-all resize-none ${
              errors.content
                ? "border-rose-400 focus:border-rose-500"
                : "border-slate-200/60 dark:border-white/10 focus:border-indigo-400 dark:focus:border-indigo-500"
            }`}
            placeholder="Tulis quote inspirasimu di sini..."
          />
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {contentValue?.length || 0}/500 karakter
            </p>
            {(contentValue?.length || 0) > 450 && (
              <p className="text-xs text-amber-500">Mendekati batas maksimal</p>
            )}
          </div>
        </div>
      </div>

      {/* Category selection */}
      <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/40 dark:border-white/10 overflow-hidden transition-all duration-300 shadow-sm">
        <div className="p-5 md:p-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
            <TagIcon className="w-5 h-5 text-indigo-500" />
            Kategori *
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setValue("category_id", cat.id, { shouldValidate: true })
                }
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  currentCategoryId === cat.id
                    ? "ring-2 ring-offset-2 ring-offset-white dark:ring-offset-transparent shadow-md"
                    : "hover:scale-105 opacity-70 hover:opacity-100"
                }`}
                style={{
                  backgroundColor:
                    currentCategoryId === cat.id
                      ? `${cat.color}20`
                      : "rgba(255,255,255,0.05)",
                  color: currentCategoryId === cat.id ? cat.color : undefined,
                  border: `1px solid ${currentCategoryId === cat.id ? `${cat.color}40` : "rgba(255,255,255,0.1)"}`,
                }}
              >
                <span className="mr-1">{cat.icon}</span>
                {cat.name}
              </button>
            ))}
          </div>
          {errors.category_id && (
            <p className="text-xs text-rose-500 mt-2">
              {errors.category_id.message}
            </p>
          )}
        </div>
      </div>

      {/* Song information */}
      <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/40 dark:border-white/10 overflow-hidden transition-all duration-300 shadow-sm">
        <div className="p-5 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Music className="w-5 h-5 text-indigo-500" />
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Potongan Lagu
            </label>
            <span className="text-xs text-slate-400">(Opsional)</span>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                {...register("song_title")}
                className="w-full px-4 py-3 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-all"
                placeholder="Judul lagu"
              />
              <input
                {...register("song_artist")}
                className="w-full px-4 py-3 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-all"
                placeholder="Nama artis"
              />
            </div>
            <textarea
              {...register("song_lyric_snippet")}
              rows={2}
              className="w-full px-4 py-3 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-all resize-none"
              placeholder="Potongan lirik yang relevan (opsional)..."
            />
            <input
              {...register("spotify_url")}
              className={`w-full px-4 py-3 bg-white/50 dark:bg-white/5 border rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none transition-all ${
                errors.spotify_url
                  ? "border-rose-400 focus:border-rose-500"
                  : "border-slate-200/60 dark:border-white/10 focus:border-indigo-400 dark:focus:border-indigo-500"
              }`}
              placeholder="Spotify URL (contoh: https://open.spotify.com/track/...)"
            />
            {errors.spotify_url && (
              <p className="text-[10px] text-rose-500 px-1">
                {errors.spotify_url.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/40 dark:border-white/10 overflow-hidden transition-all duration-300 shadow-sm">
        <div className="p-5 md:p-6">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
            Tags (Maksimal 5)
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {currentTags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 rounded-full text-sm"
              >
                #{t}
                <button
                  type="button"
                  onClick={() => removeTag(t)}
                  className="hover:bg-indigo-200 dark:hover:bg-indigo-500/30 rounded-full p-0.5 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && (e.preventDefault(), addTag())
              }
              className="flex-1 px-4 py-2.5 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-all"
              placeholder="#inspirasi"
            />
            <button
              type="button"
              onClick={addTag}
              disabled={currentTags.length >= 5}
              className="px-4 py-2.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-200 dark:hover:bg-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
            Gunakan tag untuk memudahkan pencarian quote-mu
          </p>
        </div>
      </div>

      {/* Background color */}
      <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/40 dark:border-white/10 overflow-hidden transition-all duration-300 shadow-sm">
        <div className="p-5 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-5 h-5 text-indigo-500" />
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Warna Background Quote
            </label>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {BG_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setValue("bg_color", c.value)}
                className="group relative"
                title={c.label}
              >
                <div
                  className={`w-full aspect-square rounded-xl transition-all duration-200 ${
                    currentBgColor === c.value
                      ? "ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-transparent scale-110 shadow-lg"
                      : "hover:scale-105 opacity-80 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Submit button */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-500/30 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            submitText
          )}
        </button>
      </div>
    </form>
  );
}
