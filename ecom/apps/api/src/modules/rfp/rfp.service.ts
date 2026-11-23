import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { NotificationsService } from '../notifications/notifications.service.js';
import { SettingsService } from '../settings/settings.service.js';
import type { RfpDto } from './rfp.dto.js';

/** Company-website inquiries (SPEC §7.2) go to admins through the notification service. */
@Injectable()
export class RfpService {
  private readonly logger = new Logger(RfpService.name);

  constructor(
    private readonly settings: SettingsService,
    private readonly notifications: NotificationsService,
  ) {}

  async submit(input: RfpDto): Promise<void> {
    // A filled honeypot is a bot: answer like a success so it learns nothing, send nothing.
    if (input.website?.trim()) return;

    const to = await this.settings.get().then((settings) => settings.rfpEmail).catch(() => {
      this.logger.error('Email recipient for "rfp.inquiry" could not be loaded');
      return '';
    });
    await this.notifications.notify('rfp.inquiry', {
      rfpId: randomUUID(),
      to,
      replyTo: input.email,
      company: input.company,
      contactPerson: input.contactPerson,
      email: input.email,
      phone: input.phone ?? null,
      location: input.location ?? null,
      service: input.service,
      brief: input.brief,
    });
  }
}
