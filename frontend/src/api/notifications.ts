import api from './axios'

export interface NotificationData {
  message: string
  user_id?: number
  quote_id?: number
  comment_id?: number
}

export interface AppNotification {
  id: string
  type: string
  data: NotificationData
  read_at: string | null
  created_at: string
}

export const notificationsApi = {
  list: (page = 1) => 
    api.get<{ data: AppNotification[], meta: any }>('/notifications', { params: { page } }),
    
  unreadCount: () => 
    api.get<{ unread_count: number }>('/notifications/unread'),
    
  markAsRead: (id: string) => 
    api.put<{ message: string, unread_count: number }>(`/notifications/${id}/read`),
    
  markAllAsRead: () => 
    api.put<{ message: string, unread_count: number }>('/notifications/read-all'),
}
