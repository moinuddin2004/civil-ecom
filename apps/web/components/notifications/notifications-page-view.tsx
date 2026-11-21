"use client";

import {
  DEFAULT_PAGE_SIZE,
  type ApiListResponse,
  type NotificationDTO,
} from "@aricon/shared";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { NotificationScope } from "@/lib/notifications/notification-api";
import {
  useMarkAllRead,
  useMarkRead,
  useNotificationList,
} from "@/lib/notifications/use-notifications";
import { NotificationItem } from "./notification-item";

interface NotificationsPageViewProps {
  scope: NotificationScope;
  userId: string;
  initialPage: ApiListResponse<NotificationDTO>;
}

export function NotificationsPageView({
  scope,
  userId,
  initialPage,
}: NotificationsPageViewProps) {
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const list = useNotificationList(
    scope,
    userId,
    { page, pageSize: DEFAULT_PAGE_SIZE, unreadOnly },
    {
      initialData: page === 1 && !unreadOnly ? initialPage : undefined,
    },
  );
  const markRead = useMarkRead(scope, userId);
  const markAll = useMarkAllRead(scope, userId);
  const totalPages = Math.max(
    1,
    Math.ceil((list.data?.meta.total ?? 0) / DEFAULT_PAGE_SIZE),
  );

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="type-h1">Notifications</h1>
        <Button
          type="button"
          variant="secondary"
          disabled={
            markAll.isPending ||
            list.isPending ||
            list.isError ||
            !list.data.meta.total
          }
          onClick={() =>
            markAll.mutate(undefined, {
              onSuccess: () => {
                if (unreadOnly) setPage(1);
              },
            })
          }
        >
          Mark all as read
        </Button>
      </div>
      <label className="flex min-h-11 w-fit items-center gap-3 text-sm font-medium text-ink">
        <Switch
          checked={unreadOnly}
          onCheckedChange={(checked) => {
            setUnreadOnly(checked);
            setPage(1);
          }}
        />
        Unread only
      </label>
      <div className="overflow-hidden rounded-xl border border-concrete-150 bg-surface">
        {list.isError ? (
          <p role="status" className="p-4 text-sm text-cement">
            We couldn’t load notifications.
          </p>
        ) : list.isPending ? (
          <p role="status" className="p-4 text-sm text-cement">
            Loading notifications…
          </p>
        ) : list.data.data.length ? (
          <ul className="divide-y divide-concrete-150">
            {list.data.data.map((item) => (
              <NotificationItem
                key={item.id}
                item={item}
                onOpen={(opened) => {
                  if (!opened.read) markRead.mutate(opened.id);
                }}
              />
            ))}
          </ul>
        ) : (
          <p className="p-4 text-sm text-cement">
            {unreadOnly ? "You’re all caught up" : "No notifications yet"}
          </p>
        )}
      </div>
      {totalPages > 1 || page > 1 ? (
        <nav
          aria-label="Notifications pagination"
          className="flex flex-wrap items-center gap-3"
        >
          <Button
            type="button"
            variant="secondary"
            disabled={page === 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </Button>
          <span aria-live="polite" className="text-sm text-cement">
            Page {page}
          </span>
          <Button
            type="button"
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </nav>
      ) : null}
    </section>
  );
}
