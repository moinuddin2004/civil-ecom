import {
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  ApiDataResponse,
  ApiErrorResponses,
} from '../../common/http/api-response.decorators.js';
import { ParseObjectIdPipe } from '../../common/validation/parse-object-id.pipe.js';
import { StaffOnly, CurrentUser } from '../auth/auth.decorators.js';
import type { Principal } from '../auth/auth.types.js';
import {
  MarkReadDto,
  NotificationDto,
  NotificationListQueryDto,
  UnreadCountDto,
} from './dto/notification.dto.js';
import {
  NOTIFICATION_NOT_FOUND,
  NotificationsInboxService,
} from './notifications-inbox.service.js';

@ApiTags('Admin · Notifications')
@StaffOnly()
@Controller('admin/notifications')
export class AdminNotificationsController {
  constructor(private readonly inbox: NotificationsInboxService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiDataResponse(NotificationDto, { paginated: true })
  @ApiErrorResponses(400, 401, 403)
  list(
    @CurrentUser() caller: Principal,
    @Query() query: NotificationListQueryDto,
  ) {
    return this.inbox.list(caller, 'staff', query);
  }

  @Get('unread-count')
  @Header('Cache-Control', 'no-store')
  @ApiDataResponse(UnreadCountDto)
  unreadCount(@CurrentUser() caller: Principal) {
    return this.inbox.unreadCount(caller, 'staff');
  }

  @Post(':id/read')
  @HttpCode(200)
  @ApiDataResponse(MarkReadDto)
  @ApiErrorResponses(401, 403, 404)
  markRead(
    @CurrentUser() caller: Principal,
    @Param('id', new ParseObjectIdPipe(NOTIFICATION_NOT_FOUND)) id: string,
  ) {
    return this.inbox.markRead(caller, 'staff', id);
  }

  @Post('read-all')
  @HttpCode(200)
  @ApiDataResponse(MarkReadDto)
  markAllRead(@CurrentUser() caller: Principal) {
    return this.inbox.markAllRead(caller, 'staff');
  }
}
