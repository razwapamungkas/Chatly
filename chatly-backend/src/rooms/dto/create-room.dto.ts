import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama room tidak boleh kosong' })
  @MinLength(2, { message: 'Nama room minimal 2 karakter' })
  @MaxLength(60, { message: 'Nama room maksimal 60 karakter' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  name!: string;
}
