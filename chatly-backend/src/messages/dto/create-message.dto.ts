import { Transform } from 'class-transformer';
import {
  IsHexColor,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty({ message: 'Pesan tidak boleh kosong' })
  @MaxLength(2000, { message: 'Pesan maksimal 2000 karakter' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  content!: string;

  @IsString()
  @IsNotEmpty({ message: 'senderId wajib diisi' })
  @MaxLength(100)
  senderId!: string;

  @IsString()
  @IsNotEmpty({ message: 'senderName wajib diisi' })
  @MaxLength(50)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  senderName!: string;

  @IsOptional()
  @IsHexColor({ message: 'senderColor harus berupa hex color valid' })
  senderColor?: string;
}
