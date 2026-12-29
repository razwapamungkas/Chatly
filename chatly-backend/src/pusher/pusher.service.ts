import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Pusher from 'pusher';

export interface NewMessagePayload {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  roomId: string;
  createdAt: Date;
}

export interface PresenceMemberInfo {
  name: string;
  color: string;
}

/**
 * Wraps the Pusher Channels server SDK for real-time event broadcasting
 * and presence channel authorization.
 */
@Injectable()
export class PusherService {
  private readonly logger = new Logger(PusherService.name);
  private readonly pusher: Pusher | null;

  constructor(private readonly configService: ConfigService) {
    const appId = this.configService.get<string>('PUSHER_APP_ID');
    const key = this.configService.get<string>('PUSHER_KEY');
    const secret = this.configService.get<string>('PUSHER_SECRET');
    const cluster = this.configService.get<string>('PUSHER_CLUSTER');

    if (!appId || !key || !secret || !cluster) {
      this.logger.warn(
        'Pusher credentials are incomplete. Real-time broadcasts will fail until env vars are configured.',
      );
      this.pusher = null;
      return;
    }

    this.pusher = new Pusher({
      appId,
      key,
      secret,
      cluster,
      useTLS: true,
    });
  }

  private getClient(): Pusher {
    if (!this.pusher) {
      throw new InternalServerErrorException(
        'Pusher is not configured on the server',
      );
    }
    return this.pusher;
  }

  async triggerNewMessage(
    roomCode: string,
    payload: NewMessagePayload,
  ): Promise<void> {
    const channelName = `room-${roomCode}`;
    await this.getClient().trigger(channelName, 'new-message', payload);
  }

  authorizePresenceChannel(
    socketId: string,
    channelName: string,
    userId: string,
    userInfo: PresenceMemberInfo,
  ): Pusher.ChannelAuthResponse {
    return this.getClient().authorizeChannel(socketId, channelName, {
      user_id: userId,
      user_info: userInfo,
    });
  }
}
