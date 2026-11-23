import {
  formatDateTime,
  formatRelativeTime,
  type NotificationDTO,
} from "@aricon/shared";
import Link from "next/link";

export function NotificationItem({
  item,
  onOpen,
}: {
  item: NotificationDTO;
  onOpen: (item: NotificationDTO) => void;
}) {
  return (
    <li>
      <Link
        href={item.link}
        prefetch={false}
        onClick={() => onOpen(item)}
        className="flex gap-3 px-4 py-3 text-ink hover:bg-concrete-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueprint"
      >
        <span
          aria-hidden="true"
          className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read ? "bg-transparent" : "bg-blueprint"}`}
        />
        <span className="min-w-0 text-sm wrap-break-word">
          {!item.read ? <span className="sr-only">Unread. </span> : null}
          <span
            className={item.read ? "block font-medium" : "block font-semibold"}
          >
            {item.title}
          </span>
          <span className="mt-0.5 block text-cement">{item.body}</span>
          <time
            dateTime={item.createdAt}
            title={formatDateTime(item.createdAt)}
            className="mt-1 block text-xs text-cement"
            suppressHydrationWarning
          >
            {formatRelativeTime(item.createdAt)}
          </time>
        </span>
      </Link>
    </li>
  );
}
