export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/30 dark:border-white/5 mt-20 py-8">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">🌙</span>
            <span className="text-sm font-display font-semibold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              Lunaris
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
            Platform kutipan inspiratif dengan potongan lirik lagu — Bagikan
            kata, temukan makna, dan terhubung dengan komunitas.
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-400 dark:text-slate-500 mt-3">
            <a
              href="/terms"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Syarat & Ketentuan
            </a>
            <span>•</span>
            <a
              href="/privacy"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Kebijakan Privasi
            </a>
            <span>•</span>
            <a
              href="/about"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Tentang
            </a>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-4">
            © 2026 Lunaris — Made with{" "}
            <span className="text-rose-500">❤️</span> for quote lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
