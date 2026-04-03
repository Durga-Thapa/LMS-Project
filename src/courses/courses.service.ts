import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from 'prisma/prisma.service';
import { CreateCourseDto } from './Dto/createCourseDto';
import { IResponse } from 'src/common/interface/responseInterface';

@Injectable()
export class CoursesService {
  private readonly logger = new Logger(CoursesService.name);
  constructor(private readonly prisma: PrismaService) {}

  async createCourse(
    Dto: CreateCourseDto,
    user: { id: string; role: 'INSTRUCTOR' },
  ): Promise<IResponse> {
    try {
      this.logger.log('Trying to create course');

      if (user.role !== 'INSTRUCTOR') {
        throw new ForbiddenException('only instructor can create course');
      }

      const course = await this.prisma.course.create({
        data: {
          title: Dto.title,
          description: Dto.description,
          instructorId: user.id,
        },
        select: {
          id: true,
          title: true,
          description: true,
        },
      });

      return {
        statusCode: 201,
        message: 'course created successfully',
        data: course,
      };
    } catch (error) {
      this.logger.error('Failed to create course', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create error ');
    }
  }

  // fetch courses
  async getAllCourse(): Promise<IResponse> {
    try {
      this.logger.log('Trying to fetch all courses');

      const courses = await this.prisma.course.findMany({
        include: { instructor: true },
        orderBy: { createdAt: 'asc' },
      });

      return {
        statusCode: 200,
        message: 'Courses fetched successfully',
        data: courses,
      };
    } catch (error) {
      this.logger.error('Failed to fetch courses', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch courses error ');
    }
  }

  // fetch courses by id

  async findOne(courseId: string): Promise<IResponse> {
    try {
      this.logger.log('Trying to fetch course by id ');

      const course = await this.prisma.course.findUnique({
        where: { id: courseId },
        include: { instructor: true },
      });

      if (!course) {
        throw new NotFoundException('Course not found');
      }

      return {
        statusCode: 200,
        message: 'Course fectched successfully',
        data: course,
      };
    } catch (error) {
      this.logger.error('Failed to fetch course', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch course error ');
    }
  }
}
