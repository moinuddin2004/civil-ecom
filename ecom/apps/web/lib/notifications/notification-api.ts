import type {
  ApiListResponse,
  ApiResponse,
  NotificationDTO,
  UnreadCountDTO,
} from "@aricon/shared";
import { apiClient } from "@/lib/api-client";

export type NotificationScope = "customer" | "admin";

export interface NotificationListOptions {
  page: number;
  pageSize: number;
  unreadOnly?: boolean;
}

export function notificationPath(scope: NotificationScope): string {
  return scope === "admin" ? "/admin/notifications" : "/notifications";
}

export function listNotifications(
  scope: NotificationScope,
  options: NotificationListOptions,
  signal: AbortSignal,
) {
  const search = new URLSearchParams({
    page: String(options.page),
    pageSize: String(options.pageSize),
    ...(options.unreadOnly && { unreadOnly: "true" }),
  });
  return apiClient<ApiListResponse<NotificationDTO>>(
    `${notificationPath(scope)}?${search}`,
    { signal },
  );
}

export async function getUnreadCount(
  scope: NotificationScope,
  signal: AbortSignal,
): Promise<UnreadCountDTO> {
  const { data } = await apiClient<ApiResponse<UnreadCountDTO>>(
    `${notificationPath(scope)}/unread-count`,
    { signal },
  );
  return data;
}

export function markNotificationRead(scope: NotificationScope, id: string) {
  return apiClient<ApiResponse<{ read: true }>>(
    `${notificationPath(scope)}/${encodeURIComponent(id)}/read`,
    { method: "POST" },
  );
}

export function markAllNotificationsRead(scope: NotificationScope) {
  return apiClient<ApiResponse<{ read: true }>>(
    `${notificationPath(scope)}/read-all`,
    { method: "POST" },
  );
}
