import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 'Jane Doe' })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  customerName: string;

  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail()
  customerEmail: string;

  @ApiProperty({ example: '+94771234567' })
  @IsString()
  @MinLength(7)
  @MaxLength(30)
  customerPhone: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  serviceId: number;

  @ApiProperty({ example: '2026-07-15' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  bookingDate: string;

  @ApiProperty({ example: '14:30' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  bookingTime: string;

  @ApiPropertyOptional({ example: 'Please call on arrival.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
