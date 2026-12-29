import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { PusherAuthDto } from './dto/pusher-auth.dto';
import { PusherService } from './pusher.service';

@Controller('pusher')
export class PusherController {
  constructor(private readonly pusherService: PusherService) {}

  /**
   * Authorizes guest clients subscribing to a room's Pusher presence channel
   * so active member counts update in real time.
   */
  @Post('auth')
  @HttpCode(HttpStatus.OK)
  authorize(@Body() dto: PusherAuthDto) {
    const userId = dto.guestId || `guest-${dto.socket_id}`;
    const userInfo = {
      name: dto.displayName || 'Guest',
      color: dto.avatarColor || '#3B82F6',
    };

    return this.pusherService.authorizePresenceChannel(
      dto.socket_id,
      dto.channel_name,
      userId,
      userInfo,
    );
  }
}
