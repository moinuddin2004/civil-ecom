"use client";

import { NOTIFICATION_UNREAD_CAP } from "@aricon/shared";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { NotificationScope } from "@/lib/notifications/notification-api";
import {
  useMarkAllRead,
  useMarkRead,
  useNotificationList,
  useUnreadCount,
} from "@/lib/notifications/use-notifications";
import { routes } from "@/lib/routes";
import { NotificationItem } from "./notification-item";

const LATEST = { page: 1, pageSize: 10 };

export function NotificationBell({
  scope,
  userId,
}: {
  scope: NotificationScope;
  userId: string;
}) {
  const [open, setOpen] = useState(false);
  const unread = useUnreadCount(scope, userId);
  const list = useNotificationList(scope, userId, LATEST, { enabled: open });
  const markRead = useMarkRead(scope, userId);
  const markAll = useMarkAllRead(scope, userId);
  const count = unread.isError ? undefined : unread.data;
  const badge = count?.capped
    ? `${NOTIFICATION_UNREAD_CAP}+`
    : (count?.count ?? 0);
  const href =
    scope === "admin" ? routes.adminNotifications : routes.accountNotifications;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={
            count ? `Notifications, ${badge} unread` : "Notifications"
          }
          className="relative flex size-11 shrink-0 items-center justify-center rounded-md text-ink hover:bg-concrete-50 focus-visible:outline-2 focus-visible:outline-blueprint"
        >
          <Bell aria-hidden="true" strokeWidth={1.75} className="size-5" />
          <span aria-live="polite" aria-atomic="true">
            {badge ? (
              <span className="absolute top-0.5 right-0 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-amber px-1 text-[11px] font-bold text-ink tabular-nums">
                {badge}
                <span className="sr-only"> unread notifications</span>
              </span>
            ) : null}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={0}
        aria-label="Notifications"
        className="w-dvw max-w-dvw p-0 sm:mr-2 sm:w-96"
      >
        <div className="flex min-h-12 items-center justify-between gap-2 border-b border-concrete-150 px-4">
          <h2 className="font-semibold text-ink">Notifications</h2>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={
              markAll.isPending ||
              !(count?.count || list.data?.data.some((item) => !item.read))
            }
            onClick={() => markAll.mutate()}
          >
            Mark all as read
          </Button>
        </div>
        {list.isError ? (
          <p role="status" className="px-4 py-5 text-sm text-cement">
            We couldn’t load notifications.
          </p>
        ) : list.isPending ? (
          <p role="status" className="px-4 py-5 text-sm text-cement">
            Loading notifications…
          </p>
        ) : list.data.data.length ? (
          <ul className="max-h-[min(50dvh,18rem)] divide-y divide-concrete-150 overflow-y-auto">
            {list.data.data.map((item) => (
              <NotificationItem
                key={item.id}
                item={item}
                onOpen={(opened) => {
                  if (!opened.read) markRead.mutate(opened.id);
                  setOpen(false);
                }}
              />
            ))}
          </ul>
        ) : (
          <p className="px-4 py-5 text-sm text-cement">No notifications yet</p>
        )}
        <Link
          href={href}
          prefetch={false}
          onClick={() => setOpen(false)}
          className="flex min-h-11 items-center justify-center border-t border-concrete-150 px-4 text-sm font-medium text-blueprint hover:bg-concrete-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueprint"
        >
          View all notifications
        </Link>
      </PopoverContent>
    </Popover>
  );
}
