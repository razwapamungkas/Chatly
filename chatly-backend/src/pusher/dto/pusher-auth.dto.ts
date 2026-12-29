import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class PusherAuthDto {
  @IsString()
  @IsNotEmpty()
  socket_id!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^presence-room-[A-Za-z0-9_-]+$/, {
    message: 'Invalid presence channel name',
  })
  channel_name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  guestId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  avatarColor?: string;
}
