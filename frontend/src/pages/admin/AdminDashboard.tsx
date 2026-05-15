import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Layers, Flag, AlertCircle, Menu } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { adminApi } from "@/api/admin";
import { toast } from "sonner";

// Components
import Sidebar from "@/components/admin/Sidebar";
import QuotesTable from "@/components/admin/QuotesTable";
import UsersTable from "@/components/admin/UsersTable";
import ReportsList from "@/components/admin/ReportsList";
import NotificationForm from "@/components/admin/NotificationForm";
import CategoriesTable from "@/components/admin/CategoriesTable";
import DashboardStats from "@/components/admin/DashboardStats";
import RecentReports from "@/components/admin/RecentReports";

// Custom hooks
import {
  useAdminDashboard,
  useAdminQuotes,
  useAdminUsers,
  useAdminCategories,
  useAdminNotifications,
} from "@/hooks/useAdminData";

type TabType =
  | "dashboard"
  | "quotes"
  | "users"
  | "reports"
  | "notifications"
  | "categories";

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Hooks untuk setiap fitur
  const dashboard = useAdminDashboard();
  const quotes = useAdminQuotes();
  const users = useAdminUsers();
  const categories = useAdminCategories();
  const notifications = useAdminNotifications();

  // Cek akses admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== "admin")) {
      navigate("/");
    }
  }, [isAuthenticated, isLoading, user, navigate]);

  // Fetch dashboard data jika tab aktif
  useEffect(() => {
    if (
      isAuthenticated &&
      user?.role === "admin" &&
      activeTab === "dashboard"
    ) {
      dashboard.fetchDashboardData();
    }
  }, [isAuthenticated, user, activeTab]);

  // Handler untuk laporan
  const handleReportAction = async (id: number, action: string) => {
    try {
      await adminApi.updateReport(id, { status: "resolved", action });
      dashboard.fetchDashboardData(); // refresh ulang data dashboard
      toast.success("Laporan berhasil diproses");
    } catch (error: any) {
      const errorMsg =
        error.response?.status === 404
          ? "Endpoint API belum tersedia"
          : "Gagal memproses laporan";
      toast.error(errorMsg);
    }
  };

  if (isLoading || (dashboard.loading && activeTab === "dashboard")) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#eef2ff] dark:from-[#030712] dark:via-[#0a0f1a] dark:to-[#050914]">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <main
        className={`transition-all duration-300 ${
          sidebarOpen ? "md:ml-64" : "md:ml-20"
        }`}
      >
        {/* Tombol hamburger untuk mobile */}
        <div className="md:hidden fixed top-4 left-4 z-50">
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg bg-white/80 dark:bg-[#0a0f1c]/80 backdrop-blur shadow-md border border-white/30 dark:border-white/10"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5 text-slate-700 dark:text-slate-200" />
            </button>
          )}
        </div>

        <div className="p-6 md:p-8 pt-16 md:pt-8">
          {/* DASHBOARD TAB */}
          {activeTab === "dashboard" && (
            <div>
              <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-800 dark:text-white mb-2">
                  Dashboard Admin
                </h1>
                <p className="text-slate-500 dark:text-slate-400">
                  Selamat datang kembali, {user?.name}
                </p>
              </div>

              {dashboard.statsError ? (
                <div className="text-center py-12 bg-yellow-500/10 rounded-2xl border border-yellow-500/20">
                  <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
                  <p className="text-yellow-500">{dashboard.statsError}</p>
                  <button
                    onClick={() => dashboard.fetchDashboardData()}
                    className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm"
                  >
                    Refresh Halaman
                  </button>
                </div>
              ) : (
                <>
                  <DashboardStats
                    total_users={dashboard.stats.total_users}
                    total_quotes={dashboard.stats.total_quotes}
                    total_reports={dashboard.stats.total_reports}
                    pending_reports={dashboard.stats.pending_reports}
                  />
                  <RecentReports
                    reports={dashboard.reports}
                    onViewAll={() => setActiveTab("reports")}
                  />
                </>
              )}
            </div>
          )}

          {/* QUOTES TAB */}
          {activeTab === "quotes" && (
            <QuotesTable
              quotes={quotes.quotes}
              loading={quotes.loading}
              error={quotes.error}
              search={quotes.search}
              setSearch={quotes.setSearch}
              filter={quotes.filter}
              setFilter={quotes.setFilter}
              onRefresh={quotes.fetchQuotes}
              onStatusChange={quotes.updateQuoteStatus}
              onDelete={quotes.deleteQuote}
              loadingMore={quotes.loadingMore}
              hasMore={quotes.hasMore}
              onLoadMore={quotes.loadMore}
            />
          )}

          {/* USERS TAB */}
          {activeTab === "users" && (
            <UsersTable
              users={users.users}
              loading={users.loading}
              error={users.error}
              search={users.search}
              setSearch={users.setSearch}
              onRoleChange={users.updateUserRole}
              onDelete={users.deleteUser}
              onRefresh={users.fetchUsers}
              loadingMore={users.loadingMore}
              hasMore={users.hasMore}
              onLoadMore={users.loadMore}
            />
          )}

          {/* CATEGORIES TAB */}
          {activeTab === "categories" && (
            <div>
              <h1 className="text-2xl font-display font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                <Layers className="w-6 h-6 text-indigo-500" />
                Manajemen Kategori
              </h1>
              <CategoriesTable
                categories={categories.categories}
                onRefresh={categories.fetchCategories}
              />
            </div>
          )}

          {/* REPORTS TAB */}
          {activeTab === "reports" && (
            <div>
              <h1 className="text-2xl font-display font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                <Flag className="w-6 h-6 text-orange-500" />
                Laporan Pengguna
              </h1>
              <ReportsList
                reports={dashboard.reports || []}
                onResolve={handleReportAction}
              />
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === "notifications" && (
            <NotificationForm
              title={notifications.title}
              setTitle={notifications.setTitle}
              message={notifications.message}
              setMessage={notifications.setMessage}
              type={notifications.type}
              setType={notifications.setType}
              loading={notifications.sending}
              onSubmit={notifications.sendNotification}
              onSendTest={notifications.sendTestNotification}
            />
          )}
        </div>
      </main>
    </div>
  );
}
