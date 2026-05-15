import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import { toast } from 'sonner';

export interface DashboardStats {
  total_users: number;
  total_quotes: number;
  total_reports: number;
  pending_reports: number;
}

// ========== DASHBOARD ==========
export function useAdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    total_users: 0,
    total_quotes: 0,
    total_reports: 0,
    pending_reports: 0,
  });
  const [reports, setReports] = useState<any[]>([]);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    setStatsError(null);
    try {
      const [statsRes, reportsRes] = await Promise.all([
        adminApi.dashboard(),
        adminApi.reports('pending', 1),
      ]);

      setStats(
        statsRes?.data?.stats || {
          total_users: 0,
          total_quotes: 0,
          total_reports: 0,
          pending_reports: 0,
        }
      );

      let reportsData: any[] = [];
      const resData = reportsRes?.data as any;
      if (resData) {
        if (Array.isArray(resData)) reportsData = resData;
        else if (Array.isArray(resData.data)) reportsData = resData.data;
        else if (resData.data && Array.isArray(resData.data.data)) reportsData = resData.data.data;
        else if (Array.isArray(resData.reports)) reportsData = resData.reports;
      }
      setReports(reportsData);
    } catch (error: any) {
      console.error('Failed to fetch dashboard:', error);
      const errorMsg =
        error.response?.status === 404
          ? 'Endpoint API belum tersedia. Pastikan backend sudah running.'
          : 'Gagal memuat data dashboard';
      setStatsError(errorMsg);
      toast.error(errorMsg);
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { stats, reports, statsError, loading, fetchDashboardData };
}

// ========== QUOTES ==========
export function useAdminQuotes() {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchQuotes = useCallback(async (isLoadMore = false) => {
    if (isLoadMore) setLoadingMore(true);
    else {
      setLoading(true);
      setPage(1);
    }
    
    setError(null);
    try {
      const currentPage = isLoadMore ? page + 1 : 1;
      const res = await adminApi.getQuotes({
        search: search || undefined,
        status: filter !== 'all' ? filter : undefined,
        page: currentPage,
      });
      
      let quotesData: any[] = [];
      const resData = res?.data as any;
      if (resData?.data) {
        quotesData = Array.isArray(resData.data) ? resData.data : resData.data.data || [];
      }
      
      if (isLoadMore) {
        setQuotes(prev => [...prev, ...quotesData]);
        setPage(currentPage);
      } else {
        setQuotes(quotesData);
      }
      
      if (resData?.data?.meta) {
        setHasMore(resData.data.meta.current_page < resData.data.meta.last_page);
      } else {
        setHasMore(false);
      }
    } catch (error: any) {
      console.error('Failed to fetch quotes:', error);
      const errorMsg =
        error.response?.status === 404
          ? 'Endpoint API /admin/quotes belum tersedia.'
          : 'Gagal memuat quotes';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [search, filter, page]);

  useEffect(() => {
    fetchQuotes(false);
  }, [search, filter]); // Re-fetch on search/filter change, reset to page 1

  const updateQuoteStatus = async (quoteId: number, status: 'approved' | 'rejected') => {
    try {
      await adminApi.updateQuoteStatus(quoteId, status);
      toast.success(`Quote ${status === 'approved' ? 'disetujui' : 'ditolak'}`);
      fetchQuotes(false);
    } catch (error: any) {
      const errorMsg = error.response?.status === 404 ? 'Endpoint API belum tersedia' : 'Gagal mengupdate status quote';
      toast.error(errorMsg);
    }
  };

  const deleteQuote = async (quoteId: number): Promise<void> => {
    if (!confirm('Apakah Anda yakin ingin menghapus quote ini secara permanen?')) return;
    try {
      await adminApi.deleteQuote(quoteId);
      toast.success('Quote berhasil dihapus');
      fetchQuotes(false);
    } catch (error: any) {
      const errorMsg = error.response?.status === 404 ? 'Endpoint API belum tersedia' : 'Gagal menghapus quote';
      toast.error(errorMsg);
    }
  };

  return {
    quotes,
    loading,
    loadingMore,
    hasMore,
    error,
    search,
    setSearch,
    filter,
    setFilter,
    fetchQuotes: () => fetchQuotes(false),
    loadMore: () => fetchQuotes(true),
    updateQuoteStatus,
    deleteQuote,
  };
}

// ========== USERS ==========
export function useAdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchUsers = useCallback(async (isLoadMore = false) => {
    if (isLoadMore) setLoadingMore(true);
    else {
      setLoading(true);
      setPage(1);
    }
    
    setError(null);
    try {
      const currentPage = isLoadMore ? page + 1 : 1;
      const res = await adminApi.getUsers({ 
        search: search || undefined,
        page: currentPage 
      });
      
      let usersData: any[] = [];
      const resData = res?.data as any;
      if (resData?.data) {
        usersData = Array.isArray(resData.data) ? resData.data : resData.data.data || [];
      }

      if (isLoadMore) {
        setUsers(prev => [...prev, ...usersData]);
        setPage(currentPage);
      } else {
        setUsers(usersData);
      }

      if (resData?.data?.meta) {
        setHasMore(resData.data.meta.current_page < resData.data.meta.last_page);
      } else {
        setHasMore(false);
      }
    } catch (error: any) {
      console.error('Failed to fetch users:', error);
      const errorMsg =
        error.response?.status === 404
          ? 'Endpoint API /admin/users belum tersedia.'
          : 'Gagal memuat users';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchUsers(false);
  }, [search]); // Re-fetch on search change, reset to page 1

  const updateUserRole = async (userId: number, role: 'user' | 'admin') => {
    try {
      await adminApi.updateUserRole(userId, role);
      toast.success(`Role user berhasil diubah menjadi ${role}`);
      fetchUsers(false);
    } catch (error: any) {
      const errorMsg = error.response?.status === 404 ? 'Endpoint API belum tersedia' : 'Gagal mengupdate role user';
      toast.error(errorMsg);
    }
  };

  const deleteUser = async (userId: number): Promise<void> => {
    if (!confirm('Apakah Anda yakin ingin menghapus user ini secara permanen?')) return;
    try {
      await adminApi.deleteUser(userId);
      toast.success('User berhasil dihapus');
      fetchUsers(false);
    } catch (error: any) {
      const errorMsg = error.response?.status === 404 ? 'Endpoint API belum tersedia' : 'Gagal menghapus user';
      toast.error(errorMsg);
    }
  };

  return { 
    users, 
    loading, 
    loadingMore,
    hasMore,
    error, 
    search, 
    setSearch, 
    fetchUsers: () => fetchUsers(false), 
    loadMore: () => fetchUsers(true),
    updateUserRole, 
    deleteUser 
  };
}

// ========== CATEGORIES ==========
export function useAdminCategories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCategories();
      setCategories(res?.data?.data || []);
    } catch (error: any) {
      console.error('Failed to fetch categories:', error);
      setError('Gagal memuat kategori');
      toast.error('Gagal memuat kategori');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { categories, loading, error, fetchCategories };
}

// ========== NOTIFICATIONS ==========
export function useAdminNotifications() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'info' | 'success' | 'warning' | 'error'>('info');
  const [sending, setSending] = useState(false);

  const sendNotification = async (): Promise<void> => {
    if (!title.trim() || !message.trim()) {
      toast.error('Judul dan pesan tidak boleh kosong');
      return;
    }
    setSending(true);
    try {
      await adminApi.sendNotification({ title, message, type });
      toast.success('Notifikasi berhasil dikirim ke semua user');
      setTitle('');
      setMessage('');
    } catch (error: any) {
      const errorMsg = error.response?.status === 404 ? 'Endpoint API belum tersedia' : 'Gagal mengirim notifikasi';
      toast.error(errorMsg);
    } finally {
      setSending(false);
    }
  };

  const sendTestNotification = async (): Promise<void> => {
    if (!title.trim() || !message.trim()) {
      toast.error('Judul dan pesan tidak boleh kosong');
      return;
    }
    try {
      await adminApi.sendTestNotification({ title, message, type });
      toast.success('Test notifikasi terkirim! Cek notifikasi Anda.');
    } catch (error: any) {
      const errorMsg = error.response?.status === 404 ? 'Endpoint API /admin/notifications/test belum tersedia' : 'Gagal mengirim test notifikasi';
      toast.error(errorMsg);
    }
  };

  return { title, setTitle, message, setMessage, type, setType, sending, sendNotification, sendTestNotification };
}