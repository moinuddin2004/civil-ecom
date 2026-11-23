import type { ApiListResponse, NotificationDTO } from "@aricon/shared";
import type { Metadata } from "next";
import { NotificationsPageView } from "@/components/notifications/notifications-page-view";
import { requireStaff } from "@/lib/admin-data";
import { apiServer } from "@/lib/api-server";
import { notificationPath } from "@/lib/notifications/notification-api";

export const metadata: Metadata = {
  title: "Notifications",
  robots: { index: false, follow: false },
};

export default async function NotificationsPage() {
  const { user } = await requireStaff();
  const initialPage = await apiServer<ApiListResponse<NotificationDTO>>(
    notificationPath("admin"),
  );
  return (
    <NotificationsPageView
      key={user.id}
      scope="admin"
      userId={user.id}
      initialPage={initialPage}
    />
  );
}
