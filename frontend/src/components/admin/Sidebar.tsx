import React from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Flag,
  Bell,
  ShieldAlert,
  LogOut,
  X,
  Menu,
  Layers,
} from "lucide-react";

interface SidebarItem {
  id:
    | "dashboard"
    | "quotes"
    | "users"
    | "reports"
    | "notifications"
    | "categories";
  label: string;
  icon: React.ElementType;
}

const sidebarItems: SidebarItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "quotes", label: "Kelola Quotes", icon: BookOpen },
  { id: "users", label: "Kelola Users", icon: Users },
  { id: "categories", label: "Kategori", icon: Layers },
  { id: "reports", label: "Laporan", icon: Flag },
  { id: "notifications", label: "Notifikasi Massal", icon: Bell },
];

interface SidebarProps {
  activeTab: SidebarItem["id"];
  setActiveTab: (tab: SidebarItem["id"]) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  sidebarOpen,
  setSidebarOpen,
}: SidebarProps) {
  const navigate = useNavigate();

  return (
    <>
      {/* Overlay untuk mobile */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity duration-300 ${
          sidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 h-full z-50
          bg-white/80 dark:bg-[#0a0f1c]/90 backdrop-blur-2xl
          border-r border-white/40 dark:border-white/10
          transition-all duration-300 ease-in-out
          
          /* Aturan dasar (Mobile): Lebar selalu 64, geser ke luar/dalam sesuai state */
          w-64 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          
          /* Aturan Desktop (md): Selalu di dalam layar (translate-0), lebarnya menyesuaikan state */
          md:translate-x-0 ${sidebarOpen ? "md:w-64" : "md:w-20"}
        `}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="p-5 border-b border-white/30 dark:border-white/10 flex items-center justify-between">
            <div
              className={`flex items-center gap-2 transition-all duration-200 ${
                !sidebarOpen ? "md:justify-center md:w-full" : ""
              }`}
            >
              <ShieldAlert className="w-6 h-6 text-indigo-500 flex-shrink-0" />
              <span
                className={`font-display font-bold text-lg whitespace-nowrap transition-opacity duration-200 ${
                  !sidebarOpen ? "md:hidden" : ""
                }`}
              >
                Admin Panel
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1 rounded-lg hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
              aria-label={sidebarOpen ? "Tutup sidebar" : "Buka sidebar"}
            >
              {sidebarOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto overflow-x-hidden">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 768) setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
                  ${
                    activeTab === item.id
                      ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md"
                      : "text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10"
                  }
                  ${!sidebarOpen ? "md:justify-center" : ""}
                `}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span
                  className={`text-sm font-medium whitespace-nowrap transition-opacity duration-200 ${
                    !sidebarOpen ? "md:hidden" : ""
                  }`}
                >
                  {item.label}
                </span>
              </button>
            ))}
          </nav>

          {/* Footer - Tombol Keluar */}
          <div className="p-3 border-t border-white/30 dark:border-white/10">
            <button
              onClick={() => navigate("/")}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10 transition-colors
                ${!sidebarOpen ? "md:justify-center" : ""}
              `}
            >
              <LogOut className="w-5 h-5 flex-shrink-0 text-rose-500" />
              <span
                className={`text-sm font-medium whitespace-nowrap transition-opacity duration-200 text-rose-500 ${
                  !sidebarOpen ? "md:hidden" : ""
                }`}
              >
                Keluar Panel
              </span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
