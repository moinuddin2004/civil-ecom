import {
  NOTIFICATION_UNREAD_CAP,
  type NotificationDTO,
  type UnreadCountDTO,
} from '@aricon/shared';
import { Injectable } from '@nestjs/common';
import { AppError } from '../../common/errors/app-error.js';
import { Paginated } from '../../common/http/envelope.js';
import type { NotificationAudience } from '../../models/notification.model.js';
import type { Principal } from '../auth/auth.types.js';
import type { NotificationListQueryDto } from './dto/notification.dto.js';
import { NotificationsRepository } from './notifications.repository.js';

export const NOTIFICATION_NOT_FOUND = "We couldn't find that notification.";

@Injectable()
export class NotificationsInboxService {
  constructor(private readonly repository: NotificationsRepository) {}

  async list(
    caller: Principal,
    audience: NotificationAudience,
    { page, pageSize, unreadOnly }: NotificationListQueryDto,
  ): Promise<Paginated<NotificationDTO>> {
    const [rows, total] = await this.repository.list(
      caller,
      audience,
      unreadOnly,
      page,
      pageSize,
    );
    return new Paginated(
      rows.map((row) => ({
        id: String(row._id),
        event: row.event,
        title: row.title,
        body: row.body,
        link: row.link,
        read: Boolean(row.readAt),
        createdAt: row.createdAt.toISOString(),
      })),
      { page, pageSize, total },
    );
  }

  async unreadCount(
    caller: Principal,
    audience: NotificationAudience,
  ): Promise<UnreadCountDTO> {
    const unread = await this.repository.countUnread(
      caller,
      audience,
      NOTIFICATION_UNREAD_CAP + 1,
    );
    return {
      count: Math.min(unread, NOTIFICATION_UNREAD_CAP),
      capped: unread > NOTIFICATION_UNREAD_CAP,
    };
  }

  async markRead(
    caller: Principal,
    audience: NotificationAudience,
    id: string,
  ): Promise<{ read: true }> {
    if (!(await this.repository.markRead(caller, audience, id)))
      throw AppError.notFound(NOTIFICATION_NOT_FOUND);
    return { read: true };
  }

  async markAllRead(
    caller: Principal,
    audience: NotificationAudience,
  ): Promise<{ read: true }> {
    await this.repository.markAllRead(caller, audience);
    return { read: true };
  }
}
