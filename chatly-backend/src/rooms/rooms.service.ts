import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { customAlphabet } from 'nanoid';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';

const generateRoomCode = customAlphabet(
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  6,
);

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  async createRoom(dto: CreateRoomDto) {
    const maxAttempts = 5;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const code = generateRoomCode();
      try {
        return await this.prisma.room.create({
          data: {
            code,
            name: dto.name,
          },
        });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          continue;
        }
        throw error;
      }
    }

    throw new InternalServerErrorException(
      'Gagal membuat kode room unik, silakan coba lagi',
    );
  }

  async listRooms() {
    const rooms = await this.prisma.room.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 30,
      include: {
        _count: {
          select: { messages: true },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            id: true,
            content: true,
            senderName: true,
            createdAt: true,
          },
        },
      },
    });

    return rooms.map(({ messages, _count, ...room }) => ({
      ...room,
      messageCount: _count.messages,
      lastMessage: messages[0] ?? null,
    }));
  }

  async getRoomByCode(code: string, limit = 50) {
    const safeLimit = Math.min(Math.max(limit, 1), 100);

    const room = await this.prisma.room.findUnique({
      where: { code },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: safeLimit,
        },
      },
    });

    if (!room) {
      throw new NotFoundException(`Room dengan kode "${code}" tidak ditemukan`);
    }

    return {
      ...room,
      messages: room.messages.reverse(),
    };
  }
}
