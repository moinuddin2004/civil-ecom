import { Global, Module } from '@nestjs/common';
import { SettingsModule } from '../settings/settings.module.js';
import { UsersModule } from '../users/users.module.js';
import { AdminNotificationsController } from './admin-notifications.controller.js';
import { EmailDeliveryService } from './email-delivery.service.js';
import { MailService } from './mail.service.js';
import { NotificationRecipientsService } from './notification-recipients.service.js';
import { NotificationsInboxService } from './notifications-inbox.service.js';
import { NotificationsController } from './notifications.controller.js';
import { NotificationsRepository } from './notifications.repository.js';
import { NotificationsService } from './notifications.service.js';

@Global()
@Module({
  imports: [SettingsModule, UsersModule],
  controllers: [NotificationsController, AdminNotificationsController],
  providers: [
    NotificationsService,
    EmailDeliveryService,
    MailService,
    NotificationRecipientsService,
    NotificationsInboxService,
    NotificationsRepository,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
