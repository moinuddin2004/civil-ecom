import type { ApiListResponse, NotificationDTO } from "@aricon/shared";
import type { Metadata } from "next";
import { NotificationsPageView } from "@/components/notifications/notifications-page-view";
import { apiServer, requireCustomer } from "@/lib/api-server";
import { routes } from "@/lib/routes";
import { notificationPath } from "@/lib/notifications/notification-api";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const user = await requireCustomer(routes.accountNotifications);
  const initialPage = await apiServer<ApiListResponse<NotificationDTO>>(
    notificationPath("customer"),
  );
  return (
    <NotificationsPageView
      key={user.id}
      scope="customer"
      userId={user.id}
      initialPage={initialPage}
    />
  );
}
