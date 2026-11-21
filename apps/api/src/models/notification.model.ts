import {
  IN_APP_NOTIFICATION_EVENTS,
  NOTIFICATION_RETENTION_DAYS,
  PERMISSION_KEYS,
  type InAppNotificationEvent,
  type Permission,
} from '@aricon/shared';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';
import { BASE_SCHEMA_OPTIONS, type Lean, TimestampedEntity } from './common.js';

export type NotificationAudience = 'customer' | 'staff';
export const NOTIFICATION_TITLE_MAX = 120;
export const NOTIFICATION_BODY_MAX = 300;

@Schema({ ...BASE_SCHEMA_OPTIONS, collection: 'notifications' })
export class Notification extends TimestampedEntity {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  recipientId!: Types.ObjectId;

  @Prop({ type: String, enum: ['customer', 'staff'], required: true })
  audience!: NotificationAudience;

  @Prop({ type: String, enum: IN_APP_NOTIFICATION_EVENTS, required: true })
  event!: InAppNotificationEvent;

  @Prop({ type: String, required: true, maxlength: NOTIFICATION_TITLE_MAX })
  title!: string;

  @Prop({ type: String, required: true, maxlength: NOTIFICATION_BODY_MAX })
  body!: string;

  @Prop({
    type: String,
    required: true,
    maxlength: 200,
    match: /^\/(?!\/)[^\\]*$/,
  })
  link!: string;

  @Prop({ type: String, enum: PERMISSION_KEYS })
  requiredPermission?: Permission;

  @Prop({ type: Boolean, default: false })
  adminOnly!: boolean;

  @Prop({ type: String, enum: ['order', 'rfp'], required: true })
  entityType!: 'order' | 'rfp';

  @Prop({ type: String, required: true })
  entityId!: string;

  @Prop({ type: String, required: true })
  dedupeKey!: string;

  @Prop({ type: Date })
  readAt?: Date;
}

export type NotificationLean = Lean<Notification>;
export const NotificationSchema = SchemaFactory.createForClass(Notification);

NotificationSchema.index({
  recipientId: 1,
  audience: 1,
  createdAt: -1,
  _id: -1,
});
NotificationSchema.index({ recipientId: 1, audience: 1, readAt: 1 });
NotificationSchema.index({ recipientId: 1, dedupeKey: 1 }, { unique: true });
NotificationSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: NOTIFICATION_RETENTION_DAYS * 24 * 3600 },
);
