import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

export class UserLoginDto {
  @ApiProperty({
    description: 'Email of the user must be valid',
    example: 'durgathapa@gmail.com',
  })
  @IsString()
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @Matches(/^[a-zA-Z0-9._]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, {
    message: 'Email must contain "need@"',
  })
  email: string;

  @ApiProperty({ description: 'Password, minimum 6 length', minItems: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
