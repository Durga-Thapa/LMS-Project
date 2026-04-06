import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min, MinLength } from 'class-validator';

export class CreateLessonDto {
  @ApiProperty({
    description: 'Title of the lesson',
    example: 'chapter 1',
  })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({
    description: 'Content of the lesson',
    example: 'This lesson is the basic csit course',
    minLength: 3,
  })
  @IsString()
  @MinLength(3)
  @IsNotEmpty()
  content!: string;

  @ApiProperty({
    description: 'Order of the lesson within the course',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  order!: number;
}
