import { useState } from "react";
import {
  Search,
  Loader2,
  UserCheck,
  Trash2,
  AlertCircle,
  Edit,
  Save,
  X,
  UserPlus,
  Camera,
} from "lucide-react";
import { adminApi } from "@/api/admin";
import { toast } from "sonner";

interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  bio?: string;
  role: "user" | "admin";
  is_banned?: boolean;
  avatar_url?: string;
}

interface UsersTableProps {
  users: User[];
  loading: boolean;
  error?: string | null;
  search: string;
  setSearch: (value: string) => void;
  onRoleChange: (id: number, role: "user" | "admin") => void;
  onDelete: (id: number) => void;
  onRefresh: () => void;
  loadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
}

export default function UsersTable({
  users,
  loading,
  error,
  search,
  setSearch,
  onRoleChange,
  onDelete,
  onRefresh,
  loadingMore,
  hasMore,
  onLoadMore,
}: UsersTableProps) {
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    username: "",
    email: "",
    bio: "",
  });
  const [updating, setUpdating] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // State for Creating User
  const [isCreating, setIsCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    bio: "",
    role: "user" as "user" | "admin",
  });

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      username: user.username,
      email: user.email || "",
      bio: user.bio || "",
    });
    setAvatarFile(null);
    setAvatarPreview(user.avatar_url || null);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;
    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append("name", editForm.name);
      formData.append("username", editForm.username);
      formData.append("email", editForm.email);
      formData.append("bio", editForm.bio);
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      await adminApi.updateUser(editingUser.id, formData);
      toast.success("User berhasil diupdate");
      onRefresh();
      setEditingUser(null);
    } catch (error: unknown) {
      console.error("Update user error:", error);
      const err = error as { response?: { data?: { message?: string } } };
      const errorMsg = err.response?.data?.message || "Gagal mengupdate user";
      toast.error(errorMsg);
    } finally {
      setUpdating(false);
    }
  };

  const handleCreateUser = async () => {
    setUpdating(true);
    try {
      const formData = new FormData();
      Object.entries(createForm).forEach(([key, value]) => {
        formData.append(key, value);
      });
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      await adminApi.createUser(formData);
      toast.success("User berhasil dibuat");
      onRefresh();
      setIsCreating(false);
      setCreateForm({
        name: "",
        username: "",
        email: "",
        password: "",
        bio: "",
        role: "user",
      });
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (error: unknown) {
      console.error("Create user error:", error);
      const err = error as { response?: { data?: { message?: string } } };
      const errorMsg = err.response?.data?.message || "Gagal membuat user";
      toast.error(errorMsg);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-4 justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-800 dark:text-white">
          Kelola Users
        </h1>
        <div className="flex gap-3">
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition shadow-md"
          >
            <UserPlus className="w-4 h-4" />
            Tambah User
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : error ? (
        <div className="text-center py-12 bg-red-500/10 rounded-2xl border border-red-500/20">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-red-500">{error}</p>
          <button
            onClick={onRefresh}
            className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm"
          >
            Coba Lagi
          </button>
        </div>
      ) : users && users.length > 0 ? (
        <div className="space-y-3">
          {users.map((user) => (
            <div
              key={user.id}
              className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.name}
                    className="w-10 h-10 rounded-full object-cover shadow-sm"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
                <div>
                  <p className="font-semibold text-slate-800 dark:text-white">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-400">@{user.username}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.role === "admin"
                      ? "bg-purple-500/20 text-purple-600"
                      : "bg-blue-500/20 text-blue-600"
                  }`}
                >
                  {user.role}
                </span>

                {/* Tombol Edit - untuk semua user (admin bisa edit siapa saja) */}
                <button
                  onClick={() => handleEditUser(user)}
                  className="p-2 bg-yellow-500/20 text-yellow-600 rounded-lg hover:bg-yellow-500/30 transition"
                  title="Edit User"
                >
                  <Edit className="w-4 h-4" />
                </button>

                {user.role !== "admin" && (
                  <>
                    <button
                      onClick={() => onRoleChange(user.id, "admin")}
                      className="p-2 bg-purple-500/20 text-purple-600 rounded-lg hover:bg-purple-500/30 transition"
                      title="Jadikan Admin"
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(user.id)}
                      className="p-2 bg-red-500/20 text-red-600 rounded-lg hover:bg-red-500/30 transition"
                      title="Hapus User"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center pt-6">
              <button
                onClick={onLoadMore}
                disabled={loadingMore}
                className="flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/10 transition-all disabled:opacity-50 shadow-sm"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                    <span>Memuat...</span>
                  </>
                ) : (
                  "Muat Lebih Banyak"
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 bg-white/40 dark:bg-[#0a0f1c]/40 rounded-2xl">
          <p className="text-slate-500">Tidak ada data user</p>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setEditingUser(null)}
          />
          <div className="relative w-full max-w-md bg-white/90 dark:bg-[#0a0f1c]/90 backdrop-blur-2xl rounded-2xl border border-white/50 dark:border-white/10 shadow-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-display font-bold text-slate-800 dark:text-white">
                Edit User
              </h3>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1 rounded-full hover:bg-white/50 dark:hover:bg-white/10 transition"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
              <div className="relative group cursor-pointer" onClick={() => document.getElementById('avatar-input')?.click()}>
                {avatarPreview ? (
                  <img src={avatarPreview} className="w-20 h-20 rounded-full object-cover ring-2 ring-indigo-500/50" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-indigo-500/10 flex items-center justify-center ring-2 ring-indigo-500/50">
                    <Camera className="w-8 h-8 text-indigo-500" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
              <input type="file" id="avatar-input" className="hidden" accept="image/*" onChange={handleAvatarChange} />
              <p className="text-[10px] text-slate-500 mt-2">Ganti Foto Profil</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Nama Lengkap
                </label>
                <input
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl focus:outline-none focus:border-indigo-400 transition"
                  placeholder="Nama lengkap"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Username
                </label>
                <input
                  value={editForm.username}
                  onChange={(e) =>
                    setEditForm({ ...editForm, username: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl focus:outline-none focus:border-indigo-400 transition"
                  placeholder="username"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Email
                </label>
                <input
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  type="email"
                  className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl focus:outline-none focus:border-indigo-400 transition"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Bio
                </label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bio: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl focus:outline-none focus:border-indigo-400 transition resize-none"
                  placeholder="Tentang user ini..."
                  rows={3}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setEditingUser(null)}
                className="flex-1 px-4 py-2 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl text-slate-700 dark:text-slate-200 font-medium hover:bg-white/60 dark:hover:bg-white/10 transition"
              >
                Batal
              </button>
              <button
                onClick={handleUpdateUser}
                disabled={updating}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl font-medium hover:shadow-md transition disabled:opacity-50"
              >
                {updating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Simpan
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Create User Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsCreating(false)}
          />
          <div className="relative w-full max-w-md bg-white/90 dark:bg-[#0a0f1c]/90 backdrop-blur-2xl rounded-2xl border border-white/50 dark:border-white/10 shadow-2xl p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-display font-bold text-slate-800 dark:text-white">
                Tambah User Baru
              </h3>
              <button
                onClick={() => setIsCreating(false)}
                className="p-1 rounded-full hover:bg-white/50 dark:hover:bg-white/10 transition"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
              <div className="relative group cursor-pointer" onClick={() => document.getElementById('create-avatar-input')?.click()}>
                {avatarPreview ? (
                  <img src={avatarPreview} className="w-20 h-20 rounded-full object-cover ring-2 ring-indigo-500/50" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-indigo-500/10 flex items-center justify-center ring-2 ring-indigo-500/50">
                    <Camera className="w-8 h-8 text-indigo-500" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
              <input type="file" id="create-avatar-input" className="hidden" accept="image/*" onChange={handleAvatarChange} />
              <p className="text-[10px] text-slate-500 mt-2">Foto Profil (Opsional)</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Nama</label>
                  <input
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Username</label>
                  <input
                    value={createForm.username}
                    onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                    className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email</label>
                <input
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  type="email"
                  className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Password</label>
                <input
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  type="password"
                  className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Role</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as 'user' | 'admin' })}
                  className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-sm"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Bio</label>
                <textarea
                  value={createForm.bio}
                  onChange={(e) => setCreateForm({ ...createForm, bio: e.target.value })}
                  className="w-full px-4 py-2 bg-white/50 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 rounded-xl text-sm resize-none"
                  rows={2}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsCreating(false)}
                className="flex-1 px-4 py-2 bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/10 rounded-xl text-sm font-medium"
              >
                Batal
              </button>
              <button
                onClick={handleCreateUser}
                disabled={updating}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Buat User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
