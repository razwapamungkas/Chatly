import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PusherService } from '../pusher/pusher.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pusherService: PusherService,
  ) {}

  async sendMessage(roomCode: string, dto: CreateMessageDto) {
    const room = await this.prisma.room.findUnique({
      where: { code: roomCode },
      select: { id: true, code: true },
    });

    if (!room) {
      throw new NotFoundException(
        `Room dengan kode "${roomCode}" tidak ditemukan`,
      );
    }

    const [message] = await this.prisma.$transaction([
      this.prisma.message.create({
        data: {
          content: dto.content,
          senderId: dto.senderId,
          senderName: dto.senderName,
          senderColor: dto.senderColor ?? '#3B82F6',
          roomId: room.id,
        },
      }),
      this.prisma.room.update({
        where: { id: room.id },
        data: { updatedAt: new Date() },
      }),
    ]);

    await this.pusherService.triggerNewMessage(room.code, message);

    return message;
  }
}
