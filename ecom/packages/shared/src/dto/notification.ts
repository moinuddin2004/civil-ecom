import type { InAppNotificationEvent } from "../enums.js";

export interface NotificationDTO {
  id: string;
  event: InAppNotificationEvent;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: string;
}

export interface UnreadCountDTO {
  count: number;
  capped: boolean;
}
