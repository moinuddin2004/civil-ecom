"use client";

import {
  NOTIFICATION_POLL_MS,
  type ApiListResponse,
  type NotificationDTO,
} from "@aricon/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { isApiError } from "@/lib/api-errors";
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationListOptions,
  type NotificationScope,
} from "./notification-api";

function inboxKey(scope: NotificationScope, userId: string) {
  return ["notifications", scope, userId] as const;
}

function isSessionError(error: unknown): boolean {
  return isApiError(error) && (error.status === 401 || error.status === 403);
}

export function useUnreadCount(scope: NotificationScope, userId: string) {
  return useQuery({
    queryKey: [...inboxKey(scope, userId), "unread-count"],
    queryFn: ({ signal }) => getUnreadCount(scope, signal),
    refetchInterval: (query) =>
      isSessionError(query.state.error) ? false : NOTIFICATION_POLL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: (query) =>
      !isSessionError(query.state.error) && "always",
    refetchOnReconnect: (query) => !isSessionError(query.state.error),
  });
}

export function useNotificationList(
  scope: NotificationScope,
  userId: string,
  options: NotificationListOptions,
  {
    enabled = true,
    initialData,
  }: { enabled?: boolean; initialData?: ApiListResponse<NotificationDTO> } = {},
) {
  return useQuery({
    queryKey: [...inboxKey(scope, userId), "list", options],
    queryFn: ({ signal }) => listNotifications(scope, options, signal),
    enabled,
    initialData,
    initialDataUpdatedAt: 0,
    refetchOnMount: "always",
  });
}

export function useMarkRead(scope: NotificationScope, userId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(scope, id),
    onSettled: () =>
      client.invalidateQueries({ queryKey: inboxKey(scope, userId) }),
    onError: () => toast.error("We couldn't mark that notification as read."),
  });
}

export function useMarkAllRead(scope: NotificationScope, userId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => markAllNotificationsRead(scope),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: inboxKey(scope, userId) }),
    onError: () => toast.error("We couldn't mark the notifications as read."),
  });
}
