import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class EnrollStudentDto {
  @ApiProperty({ description: 'ID of the course' })
  @IsUUID()
  @IsNotEmpty()
  @IsString()
  courseId!: string;

  @ApiProperty({ description: 'ID of the student' })
  @IsUUID()
  @IsNotEmpty()
  @IsString()
  studentId!: string;
}
