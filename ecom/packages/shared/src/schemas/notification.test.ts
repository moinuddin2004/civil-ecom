import { describe, expect, it } from "vitest";
import {
  NOTIFICATION_POLL_MS,
  NOTIFICATION_RETENTION_DAYS,
  NOTIFICATION_UNREAD_CAP,
} from "../constants.js";
import { notificationListQuerySchema } from "./notification.js";

describe("notification list query", () => {
  it("defaults to the first page of all notifications", () => {
    expect(notificationListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: 20,
      unreadOnly: false,
    });
  });

  it("parses query strings and enforces the page-size limit", () => {
    expect(
      notificationListQuerySchema.parse({
        page: "2",
        pageSize: "100",
        unreadOnly: "0",
      }),
    ).toEqual({ page: 2, pageSize: 100, unreadOnly: false });
    expect(
      notificationListQuerySchema.parse({ unreadOnly: "true" }).unreadOnly,
    ).toBe(true);
    for (const input of [
      { pageSize: "101" },
      { page: "-1" },
      { unreadOnly: "yes" },
    ]) {
      expect(notificationListQuerySchema.safeParse(input).success).toBe(false);
    }
  });

  it("uses the specified poll interval, retention and badge cap", () => {
    expect([
      NOTIFICATION_POLL_MS,
      NOTIFICATION_RETENTION_DAYS,
      NOTIFICATION_UNREAD_CAP,
    ]).toEqual([30_000, 30, 99]);
  });
});
