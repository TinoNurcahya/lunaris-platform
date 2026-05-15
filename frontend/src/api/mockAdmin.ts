// api/mockAdmin.ts
import type { AdminStats, Report, AdminQuote, AdminUser, PaginatedResponse } from './admin'

// Mock data
const MOCK_STATS: AdminStats = {
    total_users: 1250,
    total_quotes: 8450,
    total_reports: 23,
    pending_reports: 5
}

const MOCK_REPORTS: Report[] = [
    {
        id: 1,
        reporter: { id: 2, name: 'Jane Smith', username: 'janesmith' },
        quote: {
            id: 100,
            content: 'Quote yang tidak pantas',
            user: { id: 3, name: 'Bad User', username: 'baduser' }
        },
        reason: 'inappropriate',
        description: 'Mengandung kata-kata kasar',
        status: 'pending',
        created_at: new Date().toISOString()
    },
    {
        id: 2,
        reporter: { id: 4, name: 'Alice Wong', username: 'alicew' },
        quote: {
            id: 101,
            content: 'Quote plagiat dari sumber lain',
            user: { id: 5, name: 'Plagiarizer', username: 'copycat' }
        },
        reason: 'plagiarism',
        description: 'Sama persis dengan quote terkenal',
        status: 'pending',
        created_at: new Date(Date.now() - 86400000).toISOString()
    }
]

const MOCK_QUOTES: AdminQuote[] = [
    {
        id: 1,
        content: "Hidup adalah petualangan yang berani.",
        status: 'pending',
        user: { id: 1, name: 'John Doe', username: 'johndoe' },
        category: { id: 1, name: 'Motivasi', color: '#6366f1', icon: '✨' },
        likes_count: 15,
        comments_count: 3,
        created_at: new Date().toISOString()
    },
    {
        id: 2,
        content: "Jangan menunggu kesempatan, ciptakan kesempatan.",
        status: 'approved',
        user: { id: 2, name: 'Jane Smith', username: 'janesmith' },
        category: { id: 1, name: 'Motivasi', color: '#6366f1', icon: '✨' },
        likes_count: 42,
        comments_count: 7,
        created_at: new Date(Date.now() - 172800000).toISOString()
    },
    {
        id: 3,
        content: "Kegagalan adalah batu loncatan menuju kesuksesan.",
        status: 'rejected',
        user: { id: 1, name: 'John Doe', username: 'johndoe' },
        category: { id: 2, name: 'Inspirasi', color: '#10b981', icon: '💡' },
        likes_count: 8,
        comments_count: 1,
        created_at: new Date(Date.now() - 259200000).toISOString()
    },
    {
        id: 4,
        content: "Bermimpilah setinggi langit. Jika engkau jatuh, engkau akan jatuh di antara bintang-bintang.",
        status: 'pending',
        user: { id: 3, name: 'Alice Johnson', username: 'alicej' },
        category: { id: 3, name: 'Kehidupan', color: '#f59e0b', icon: '🌟' },
        likes_count: 23,
        comments_count: 5,
        created_at: new Date(Date.now() - 345600000).toISOString()
    }
]

const MOCK_USERS: AdminUser[] = [
    {
        id: 1,
        name: 'John Doe',
        username: 'johndoe',
        email: 'john@example.com',
        role: 'admin',
        is_banned: false,
        is_active: true,
        level: 15,
        xp: 12500,
        quotes_count: 45,
        followers_count: 230,
        following_count: 120,
        created_at: new Date().toISOString()
    },
    {
        id: 2,
        name: 'Jane Smith',
        username: 'janesmith',
        email: 'jane@example.com',
        role: 'user',
        is_banned: false,
        is_active: true,
        level: 8,
        xp: 3400,
        quotes_count: 23,
        followers_count: 89,
        following_count: 45,
        created_at: new Date(Date.now() - 604800000).toISOString()
    },
    {
        id: 3,
        name: 'Alice Johnson',
        username: 'alicej',
        email: 'alice@example.com',
        role: 'user',
        is_banned: true,
        is_active: false,
        level: 3,
        xp: 1200,
        quotes_count: 8,
        followers_count: 12,
        following_count: 30,
        created_at: new Date(Date.now() - 1209600000).toISOString()
    },
    {
        id: 4,
        name: 'Bob Williams',
        username: 'bobw',
        email: 'bob@example.com',
        role: 'user',
        is_banned: false,
        is_active: true,
        level: 12,
        xp: 8900,
        quotes_count: 67,
        followers_count: 156,
        following_count: 89,
        created_at: new Date(Date.now() - 86400000).toISOString()
    }
]

// Helper untuk pagination
function paginate<T>(items: T[], page: number = 1, perPage: number = 10): PaginatedResponse<T> {
    const start = (page - 1) * perPage
    const end = start + perPage
    const paginatedItems = items.slice(start, end)

    return {
        data: paginatedItems,
        meta: {
            current_page: page,
            last_page: Math.ceil(items.length / perPage),
            per_page: perPage,
            total: items.length
        }
    }
}

// Mock API dengan delay untuk simulasi network
const delay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms))

export const mockAdminApi = {
    // Dashboard
    dashboard: async () => {
        await delay()
        return { data: { stats: MOCK_STATS } }
    },

    // Reports
    reports: async (status = 'pending', page = 1, limit = 10) => {
        await delay()
        const filtered = MOCK_REPORTS.filter(r => r.status === status)
        return { data: paginate(filtered, page, limit) }
    },

    updateReport: async (id: number, data: { status: string; action?: string }) => {
        await delay()
        const report = MOCK_REPORTS.find(r => r.id === id)
        if (report) {
            report.status = data.status as 'pending' | 'reviewed' | 'resolved' | 'dismissed'
        }
        return { data: { message: 'Report updated', report } }
    },

    // Quotes
    getQuotes: async (params: Record<string, unknown>) => {
        await delay()
        let filtered = [...MOCK_QUOTES]
        if (params.status && params.status !== 'all') {
            filtered = filtered.filter(q => q.status === params.status)
        }
        if (params.search) {
            filtered = filtered.filter(q => q.content.toLowerCase().includes(params.search!.toLowerCase()))
        }
        return { data: paginate(filtered, params.page || 1, 10) }
    },

    getQuoteDetail: async (id: number) => {
        await delay()
        const quote = MOCK_QUOTES.find(q => q.id === id)
        return { data: { data: quote } }
    },

    updateQuoteStatus: async (id: number, status: 'approved' | 'rejected', note?: string) => {
        await delay()
        const quote = MOCK_QUOTES.find(q => q.id === id)
        if (quote) quote.status = status
        console.log('Quote status updated with note:', note)
        return { data: { message: 'Quote status updated' } }
    },

    updateQuote: async (id: number, data: Partial<AdminQuote>) => {
        await delay()
        const quote = MOCK_QUOTES.find(q => q.id === id)
        if (quote) Object.assign(quote, data)
        return { data: { message: 'Quote updated' } }
    },

    deleteQuote: async (id: number, permanent?: boolean) => {
        await delay()
        const index = MOCK_QUOTES.findIndex(q => q.id === id)
        if (index !== -1) MOCK_QUOTES.splice(index, 1)
        console.log('Permanent delete:', permanent)
        return { data: { message: 'Quote deleted' } }
    },

    bulkUpdateQuotes: async (ids: number[], status: 'approved' | 'rejected') => {
        await delay()
        MOCK_QUOTES.forEach(quote => {
            if (ids.includes(quote.id)) {
                quote.status = status
            }
        })
        return { data: { message: `${ids.length} quotes updated` } }
    },

    // Users
    getUsers: async (params: Record<string, unknown>) => {
        await delay()
        let filtered = [...MOCK_USERS]
        if (params.search) {
            filtered = filtered.filter(u =>
                u.name.toLowerCase().includes(params.search!.toLowerCase()) ||
                u.username.toLowerCase().includes(params.search!.toLowerCase())
            )
        }
        if (params.role && params.role !== 'all') {
            filtered = filtered.filter(u => u.role === params.role)
        }
        if (params.status === 'active') {
            filtered = filtered.filter(u => u.is_active && !u.is_banned)
        } else if (params.status === 'banned') {
            filtered = filtered.filter(u => u.is_banned)
        }
        return { data: paginate(filtered, params.page || 1, 10) }
    },

    getUserDetail: async (id: number) => {
        await delay()
        const user = MOCK_USERS.find(u => u.id === id)
        return { data: { data: user } }
    },

    updateUser: async (id: number, _unused: unknown) => {
        await delay()
        void _unused
        const user = MOCK_USERS.find(u => u.id === id)
        // In real app this is FormData, here we just mock the response
        return { data: { message: 'User updated successfully', user } }
    },

    createUser: async (_unused: unknown) => {
        await delay()
        void _unused
        const newUser: AdminUser = {
            id: MOCK_USERS.length + 1,
            name: 'New User',
            username: 'newuser',
            email: 'new@example.com',
            role: 'user',
            is_banned: false,
            is_active: true,
            level: 1,
            xp: 0,
            quotes_count: 0,
            followers_count: 0,
            following_count: 0,
            created_at: new Date().toISOString()
        }
        MOCK_USERS.push(newUser)
        return { data: { message: 'User created successfully', user: newUser } }
    },

    updateUserRole: async (id: number, role: 'user' | 'admin') => {
        await delay()
        const user = MOCK_USERS.find(u => u.id === id)
        if (user) user.role = role
        return { data: { message: 'User role updated' } }
    },

    banUser: async (id: number, isBanned: boolean, reason?: string) => {
        await delay()
        const user = MOCK_USERS.find(u => u.id === id)
        if (user) {
            user.is_banned = isBanned
            user.is_active = !isBanned
        }
        console.log('Ban reason:', reason)
        return { data: { message: `User ${isBanned ? 'banned' : 'unbanned'}` } }
    },

    deleteUser: async (id: number, permanent?: boolean) => {
        await delay()
        const index = MOCK_USERS.findIndex(u => u.id === id)
        if (index !== -1) MOCK_USERS.splice(index, 1)
        console.log('Permanent delete:', permanent)
        return { data: { message: 'User deleted' } }
    },

    resetUserPassword: async (id: number) => {
        await delay()
        console.log('Reset password for user:', id)
        return { data: { message: 'Password reset email sent' } }
    },

    updateUserLevel: async (id: number, level: number, xp: number) => {
        await delay()
        const user = MOCK_USERS.find(u => u.id === id)
        if (user) {
            user.level = level
            user.xp = xp
        }
        return { data: { message: 'User level updated' } }
    },

    // ========== NOTIFICATION METHODS - TAMBAHKAN INI ==========

    // Kirim notifikasi ke SEMUA user (mass notification)
    sendNotification: async (data: { title: string; message: string; type: string }) => {
        await delay()
        console.log('📢 MASS NOTIFICATION sent to ALL users:', data)
        console.log(`Title: ${data.title}`)
        console.log(`Message: ${data.message}`)
        console.log(`Type: ${data.type}`)
        return {
            data: {
                message: 'Mass notification sent successfully',
                recipients: MOCK_USERS.length
            }
        }
    },

    // Kirim test notifikasi hanya ke ADMIN (untuk testing)
    sendTestNotification: async (data: { title: string; message: string; type: string }) => {
        await delay()
        console.log('🔔 TEST NOTIFICATION sent to ADMIN only:', data)
        console.log(`Title: ${data.title}`)
        console.log(`Message: ${data.message}`)
        console.log(`Type: ${data.type}`)
        return {
            data: {
                message: 'Test notification sent to admin'
            }
        }
    },

    // Get notification history
    getNotificationHistory: async (page = 1, limit = 20) => {
        await delay()
        // Mock history data
        const mockHistory = [
            {
                id: 1,
                title: 'Selamat Datang di Lunaris!',
                message: 'Terima kasih telah bergabung dengan komunitas Lunaris.',
                type: 'success',
                sent_at: new Date().toISOString(),
                recipients: 1250
            },
            {
                id: 2,
                title: 'Update Fitur Baru',
                message: 'Kami telah menambahkan fitur bookmark untuk menyimpan quote favorit Anda.',
                type: 'info',
                sent_at: new Date(Date.now() - 86400000).toISOString(),
                recipients: 1248
            }
        ]
        return {
            data: paginate(mockHistory, page, limit)
        }
    },

    // ========== END NOTIFICATION METHODS ==========

    // Categories
    getCategories: async () => {
        await delay()
        return {
            data: {
                data: [
                    { id: 1, name: 'Motivasi', slug: 'motivasi', icon: '✨', color: '#6366f1', quotes_count: 150 },
                    { id: 2, name: 'Inspirasi', slug: 'inspirasi', icon: '💡', color: '#10b981', quotes_count: 120 },
                    { id: 3, name: 'Kehidupan', slug: 'kehidupan', icon: '🌟', color: '#f59e0b', quotes_count: 200 },
                ]
            }
        }
    },

    createCategory: async (data: Record<string, unknown>) => {
        await delay()
        console.log('Create category:', data)
        return { data: { message: 'Category created', category: { id: Date.now(), ...data } } }
    },

    updateCategory: async (id: number, data: Record<string, unknown>) => {
        await delay()
        console.log('Update category:', id, data)
        return { data: { message: 'Category updated' } }
    },

    deleteCategory: async (id: number) => {
        await delay()
        console.log('Delete category:', id)
        return { data: { message: 'Category deleted' } }
    },

    // System
    getSystemStats: async () => {
        await delay()
        return {
            data: {
                daily_active_users: 450,
                weekly_active_users: 2100,
                monthly_active_users: 8900,
                avg_quotes_per_user: 6.8,
                storage_used: '125 MB',
                api_calls_today: 3450
            }
        }
    },

    getActivityLogs: async (page = 1, limit = 50, _unused?: string) => {
        await delay()
        void _unused
        const mockLogs = [
            { id: 1, user: 'admin', action: 'login', ip: '127.0.0.1', created_at: new Date().toISOString() },
            { id: 2, user: 'admin', action: 'delete_quote', ip: '127.0.0.1', created_at: new Date().toISOString() },
        ]
        return { data: paginate(mockLogs, page, limit) }
    },

    clearCache: async () => {
        await delay()
        console.log('Cache cleared')
        return { data: { message: 'Cache cleared successfully' } }
    },

    exportData: async (type: 'users' | 'quotes' | 'reports', format: 'csv' | 'json' = 'csv') => {
        await delay()
        console.log(`Export ${type} as ${format}`)
        // Return mock blob
        const blob = new Blob(['mock data'], { type: format === 'csv' ? 'text/csv' : 'application/json' })
        return { data: blob }
    }
}