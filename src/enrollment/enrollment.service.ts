import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { IResponse } from 'src/common/interface/responseInterface';

@Injectable()
export class EnrollmentService {
  private readonly logger = new Logger(EnrollmentService.name);
  constructor(private readonly prisma: PrismaService) {}

  // Enroll a user in a course
  async enroll(
    studentId: string,
    courseId: string,
    user: { id: string; role: 'INSTRUCTOR' | 'STUDENT' },
  ): Promise<IResponse> {
    try {
      if (user.role !== 'INSTRUCTOR') {
        throw new ForbiddenException('Only Instructor can enroll students');
      }

      const course = await this.prisma.course.findUnique({
        where: { id: courseId },
        select: { id: true, title: true },
      });
      if (!course) {
        throw new NotFoundException('Course not Found ');
      }

      //prevent duplicate enrollment
      const existing = await this.prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: studentId, courseId } },
      });
      if (existing) {
        throw new ForbiddenException('Student already enrolled in the course');
      }

      const enrollment = await this.prisma.enrollment.create({
        data: { userId: studentId, courseId },
        include: { user: { select: { id: true, name: true } } },
      });

      return {
        statusCode: 201,
        message: 'Student enrolled successfully',
        data: enrollment,
      };
    } catch (error) {
      this.logger.error(
        `Failed to enroll student ${studentId} in course ${courseId}`,
        error,
      );
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Something went wrong while enrolling student',
      );
    }
  }

  //get enroll courses
  async getUserCourses(
    userId: string,
    user: { id: string; role: 'STUDENT' },
  ): Promise<IResponse> {
    try {
      if (user.role !== 'STUDENT') {
        throw new ForbiddenException('Only Student can fetch courses');
      }
      this.logger.log(`Fetching courses for student ${userId}`);

      const enrollments = await this.prisma.enrollment.findMany({
        where: { userId },
        include: { course: true },
        orderBy: { enrolledAt: 'asc' },
      });

      // Filter out enrollments where the course might have been deleted
      const courses = enrollments
        .map((e) => e.course)
        .filter((course) => course != null);

      this.logger.log(
        `Fetched ${courses.length} courses for student ${userId}`,
      );

      return {
        statusCode: 200,
        message: 'User courses fetched successfully',
        data: courses,
      };
    } catch (error) {
      this.logger.error(`Error fetching courses for student ${userId}`, error);
      throw new InternalServerErrorException(
        'Something went wrong while fetching user courses',
      );
    }
  }
}
