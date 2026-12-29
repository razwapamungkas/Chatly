import { Body, Controller, Param, Post } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { MessagesService } from './messages.service';

@Controller('rooms/:code/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  sendMessage(@Param('code') code: string, @Body() dto: CreateMessageDto) {
    return this.messagesService.sendMessage(code, dto);
  }
}
