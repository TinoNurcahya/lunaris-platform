import { motion, AnimatePresence } from "framer-motion";
import { Share2, Link as LinkIcon, MessageCircle } from "lucide-react";
import { toast } from "sonner";

interface ShareMenuProps {
  quoteId: number;
  quoteContent: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareMenu({
  quoteId,
  quoteContent,
  isOpen,
  onClose,
}: ShareMenuProps) {
  const shareUrl = `${window.location.origin}/quote/${quoteId}`;
  const text = `"${quoteContent.substring(0, 100)}${quoteContent.length > 100 ? "..." : ""}" — via Lunaris`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      toast.success("Link disalin ke clipboard!");
      onClose();
    } catch {
      toast.error("Gagal menyalin link");
    }
  };

  const shareLinks = [
    {
      name: "WhatsApp",
      icon: <MessageCircle className="w-5 h-5 text-green-500" />,
      href: `https://wa.me/?text=${encodeURIComponent(`${text}\n${shareUrl}`)}`,
      color: "hover:bg-green-50 dark:hover:bg-green-500/10",
    },
  ];

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Lunaris Quote", text, url: shareUrl });
        onClose();
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          toast.error("Gagal membagikan quote");
        }
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="right-0 bottom-full mb-2 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-56 bg-white/90 dark:bg-[#0a0f1c]/90 backdrop-blur-xl rounded-2xl border border-white/40 dark:border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="p-3 border-b border-slate-100 dark:border-white/5">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2">
                Bagikan ke
              </p>
            </div>

            <div className="p-1">
              {shareLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-700 dark:text-slate-200 transition-colors ${link.color}`}
                >
                  {link.icon}
                  <span className="font-medium">{link.name}</span>
                </a>
              ))}

              <div className="h-px bg-slate-100 dark:bg-white/5 my-1 mx-2" />

              <button
                onClick={copyToClipboard}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                <LinkIcon className="w-5 h-5 text-slate-400" />
                <span className="font-medium">Salin Link</span>
              </button>

              <button
                onClick={handleNativeShare}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                <Share2 className="w-5 h-5 text-slate-400" />
                <span className="font-medium">Lainnya</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}