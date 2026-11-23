import {
  IN_APP_NOTIFICATION_EVENTS,
  type InAppNotificationEvent,
  type NotificationDTO,
  type UnreadCountDTO,
} from '@aricon/shared';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '../../../common/http/pagination.dto.js';
import { IsOptionalQueryBoolean } from '../../../common/validation/validators.js';

export class NotificationListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ default: false })
  @IsOptionalQueryBoolean()
  unreadOnly: boolean = false;
}

export class NotificationDto implements NotificationDTO {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: IN_APP_NOTIFICATION_EVENTS })
  event!: InAppNotificationEvent;
  @ApiProperty() title!: string;
  @ApiProperty() body!: string;
  @ApiProperty() link!: string;
  @ApiProperty() read!: boolean;
  @ApiProperty({ format: 'date-time' }) createdAt!: string;
}

export class UnreadCountDto implements UnreadCountDTO {
  @ApiProperty() count!: number;
  @ApiProperty() capped!: boolean;
}

export class MarkReadDto {
  @ApiProperty({ example: true }) read!: true;
}
