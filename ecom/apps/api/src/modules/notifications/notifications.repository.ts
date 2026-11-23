import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { type Model, type QueryFilter } from 'mongoose';
import {
  Notification,
  type NotificationAudience,
  type NotificationLean,
} from '../../models/notification.model.js';
import type { Principal } from '../auth/auth.types.js';

type NewNotification = Omit<Notification, 'createdAt' | 'updatedAt' | 'readAt'>;

function inboxFilter(
  caller: Principal,
  audience: NotificationAudience,
): QueryFilter<Notification> {
  return {
    recipientId: caller.userId,
    audience,
    ...(audience === 'staff' &&
      caller.role !== 'ADMIN' && {
        adminOnly: mongoose.trusted({ $ne: true }),
        $or: [
          { requiredPermission: mongoose.trusted({ $exists: false }) },
          { requiredPermission: mongoose.trusted({ $in: caller.permissions }) },
        ],
      }),
  };
}

@Injectable()
export class NotificationsRepository {
  constructor(
    @InjectModel(Notification.name) private readonly model: Model<Notification>,
  ) {}

  async insertMany(rows: NewNotification[]): Promise<void> {
    try {
      await this.model.insertMany(rows, {
        ordered: false,
        throwOnValidationError: true,
      });
    } catch (error) {
      // Unordered writes still insert other recipients when one recipient already has this event.
      if (!(error instanceof mongoose.mongo.MongoBulkWriteError)) throw error;
      const writeErrors = error.result.getWriteErrors();
      if (
        error.code !== 11000 ||
        !writeErrors.length ||
        writeErrors.some(({ code }) => code !== 11000) ||
        error.result.getWriteConcernError()
      ) {
        throw error;
      }
    }
  }

  list(
    caller: Principal,
    audience: NotificationAudience,
    unreadOnly: boolean,
    page: number,
    pageSize: number,
  ) {
    const filter = {
      ...inboxFilter(caller, audience),
      ...(unreadOnly && { readAt: null }),
    };
    return Promise.all([
      this.model
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean<NotificationLean[]>()
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);
  }

  countUnread(
    caller: Principal,
    audience: NotificationAudience,
    limit: number,
  ): Promise<number> {
    return this.model
      .countDocuments({ ...inboxFilter(caller, audience), readAt: null })
      .limit(limit)
      .exec();
  }

  async markRead(
    caller: Principal,
    audience: NotificationAudience,
    id: string,
  ): Promise<boolean> {
    const filter = { ...inboxFilter(caller, audience), _id: id };
    const result = await this.model
      .updateOne({ ...filter, readAt: null }, { $set: { readAt: new Date() } })
      .exec();
    return (
      result.matchedCount > 0 ||
      (await this.model.exists(filter).exec()) !== null
    );
  }

  async markAllRead(
    caller: Principal,
    audience: NotificationAudience,
  ): Promise<void> {
    await this.model
      .updateMany(
        { ...inboxFilter(caller, audience), readAt: null },
        { $set: { readAt: new Date() } },
      )
      .exec();
  }
}
