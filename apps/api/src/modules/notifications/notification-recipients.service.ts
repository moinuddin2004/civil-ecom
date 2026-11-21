import type { Permission } from '@aricon/shared';
import { Injectable } from '@nestjs/common';
import type { Types } from 'mongoose';
import { UsersRepository } from '../users/users.repository.js';

@Injectable()
export class NotificationRecipientsService {
  constructor(private readonly users: UsersRepository) {}

  staffRecipients({
    permission,
    adminOnly,
  }: {
    permission?: Permission;
    adminOnly?: boolean;
  }): Promise<Types.ObjectId[]> {
    return this.users.notificationRecipients(permission, adminOnly);
  }
}
