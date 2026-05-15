import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "@/api/notifications";
import { useAuthStore } from "@/stores/authStore";

export function useNotifications() {
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  // Query for unread count with polling
  const unreadCountQuery = useQuery({
    queryKey: ["notifications-unread-count"],
    queryFn: async () => {
      const res = await notificationsApi.unreadCount();
      return res.data.unread_count;
    },
    enabled: isAuthenticated,
    refetchInterval: 15000, // Polling every 15 seconds
  });

  // Query for notifications list
  const notificationsQuery = useQuery({
    queryKey: ["notifications-list"],
    queryFn: async () => {
      const res = await notificationsApi.list();
      return res.data.data;
    },
    enabled: isAuthenticated,
  });

  // Mutation to mark as read
  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: (res) => {
      // Optimistically update unread count
      queryClient.setQueryData(["notifications-unread-count"], res.data.unread_count);
      queryClient.invalidateQueries({ queryKey: ["notifications-list"] });
    },
  });

  // Mutation to mark all as read
  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSuccess: (res) => {
      queryClient.setQueryData(["notifications-unread-count"], 0);
      queryClient.invalidateQueries({ queryKey: ["notifications-list"] });
    },
  });

  return {
    unreadCount: unreadCountQuery.data ?? 0,
    notifications: notificationsQuery.data ?? [],
    isLoading: notificationsQuery.isLoading,
    markAsRead: markAsReadMutation.mutate,
    markAllAsRead: markAllAsReadMutation.mutate,
  };
}
