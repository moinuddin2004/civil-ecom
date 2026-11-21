import { z } from "zod";
import { booleanQuery, pageQuery } from "./common.js";

export const notificationListQuerySchema = z.object({
  ...pageQuery,
  unreadOnly: z.union([z.boolean(), booleanQuery]).default(false),
});
