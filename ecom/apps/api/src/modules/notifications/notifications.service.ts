import {
  IN_APP_NOTIFICATION_EVENTS,
  type InAppNotificationEvent,
} from '@aricon/shared';
import { randomUUID } from 'node:crypto';
import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { Types } from 'mongoose';
import { JobsService } from '../jobs/jobs.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { EmailDeliveryService } from './email-delivery.service.js';
import { buildInAppContent } from './in-app-content.js';
import type {
  NotificationEvent,
  NotificationPayloads,
} from './notification-events.js';
import { NotificationRecipientsService } from './notification-recipients.service.js';
import { ROUTING } from './notification-routing.js';
import { NotificationsRepository } from './notifications.repository.js';

export type {
  EmailOrderLine,
  NotificationEvent,
  NotificationPayloads,
} from './notification-events.js';

/**
 * Events that can legitimately happen again for the same order (a rejected receipt is followed by
 * another upload, up to three receipts per order), so each occurrence gets its own dedupe key.
 */
const REPEATABLE_EVENTS = new Set<NotificationEvent>([
  'order.payment_rejected',
  'order.receipt_uploaded.staff',
]);

const inAppEvents = new Set<NotificationEvent>(IN_APP_NOTIFICATION_EVENTS);
function isInAppEvent(
  event: NotificationEvent,
): event is InAppNotificationEvent {
  return inAppEvents.has(event);
}

/** Delivers in-app notifications and queues email independently after business writes commit. */
@Injectable()
export class NotificationsService implements OnModuleInit {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly jobs: JobsService,
    private readonly delivery: EmailDeliveryService,
    private readonly settings: SettingsService,
    private readonly recipients: NotificationRecipientsService,
    private readonly notifications: NotificationsRepository,
  ) {}

  onModuleInit(): void {
    this.jobs.register(
      'send-email',
      ({ event, payload }) => this.delivery.deliver(event, payload),
      { concurrency: 2, retries: 3 },
    );
  }

  async notify<E extends NotificationEvent>(
    event: E,
    payload: NotificationPayloads[E],
  ): Promise<void> {
    await Promise.all([
      this.notifyInApp(event, payload),
      this.enqueueEmail(event, payload),
    ]);
  }

  private async notifyInApp(
    event: NotificationEvent,
    payload: NotificationPayloads[NotificationEvent],
  ): Promise<void> {
    const route = ROUTING[event].inApp;
    if (!route || !isInAppEvent(event)) return;
    try {
      const recipientIds =
        route.audience === 'staff'
          ? await this.recipients.staffRecipients(route)
          : 'userId' in payload
            ? [new Types.ObjectId(payload.userId)]
            : [];
      if (!recipientIds.length) return;

      const content = buildInAppContent(
        event,
        payload as NotificationPayloads[InAppNotificationEvent],
      );
      await this.notifications.insertMany(
        recipientIds.map((recipientId) => ({
          ...content,
          recipientId,
          audience: route.audience,
          event,
          requiredPermission: route.permission,
          adminOnly: route.adminOnly ?? false,
          dedupeKey: REPEATABLE_EVENTS.has(event)
            ? `${event}:${content.entityId}:${randomUUID()}`
            : `${event}:${content.entityId}`,
        })),
      );
    } catch {
      this.logger.error(`In-app notification "${event}" could not be saved`);
    }
  }

  private async enqueueEmail<E extends NotificationEvent>(
    event: E,
    payload: NotificationPayloads[E],
  ): Promise<void> {
    try {
      const { email } = ROUTING[event];
      if (email === 'never') return;
      if (email === 'staff-optional') {
        const hasRecipients = Array.isArray(payload.to)
          ? payload.to.some(Boolean)
          : Boolean(payload.to);
        if (!hasRecipients || !(await this.settings.get()).staffEmailAlerts)
          return;
      }
      await this.jobs.enqueue('send-email', { event, payload });
    } catch {
      this.logger.error(`Email "${event}" could not be queued`);
    }
  }
}
