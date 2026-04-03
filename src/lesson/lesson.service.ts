import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateLessonDto } from './Dto/createLessonDto';
import { IResponse } from 'src/common/interface/responseInterface';

@Injectable()
export class LessonService {
  private readonly logger = new Logger(LessonService.name);
  constructor(private readonly prisma: PrismaService) {}

  async createLesson(
    Dto: CreateLessonDto,
    courseId: string,
    user: { id: string; role: 'INSTRUCTOR' },
  ): Promise<IResponse> {
    try {
      if (user.role !== 'INSTRUCTOR') {
        throw new ForbiddenException(
          'only instructor of this course can create Lesson',
        );
      }
      this.logger.log('Trying to create lesson ');
      const course = await this.prisma.course.findUnique({
        where: { id: courseId },
      });
      if (!course) throw new NotFoundException('Course not found');

      const lesson = await this.prisma.lesson.create({
        data: {
          title: Dto.title,
          content: Dto.content,
          order: Dto.order,
          courseId: course.id,
        },
      });

      return {
        statusCode: 201,
        message: 'Lesson created successfully',
        data: lesson,
      };
    } catch (error) {
      this.logger.error('Failed to create lesson within Course');
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to create lesson with in the course',
      );
    }
  }

  //fetch all lessons
  async getAllLesson(courseId: string): Promise<IResponse> {
    try {
      this.logger.log('trying to fetch lessons for course');
      const course = await this.prisma.course.findMany({
        where: { id: courseId },
      });

      if (!course) {
        throw new NotFoundException('Course not found');
      }

      const lesson = await this.prisma.lesson.findMany({
        where: { courseId },
        orderBy: { order: 'asc' },
      });

      return {
        statusCode: 200,
        message: 'All lessons fetched successfully',
        data: lesson,
      };
    } catch (error) {
      this.logger.error('Failed to fetch lesson');
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch lessons');
    }
  }
}
