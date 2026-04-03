import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(user: { id: string; role: 'INSTRUCTOR' }) {
    try {
      if (user.role !== 'INSTRUCTOR') {
        throw new ForbiddenException(
          'Only Instructor can allow to fetch dashboard',
        );
      }
      // Get instructor courses
      const courses = await this.prisma.course.findMany({
        where: { instructorId: user.id },
        select: { id: true, title: true },
      });

      const courseIds = courses.map((c) => c.id);
      const totalCourses = courses.length;

      // If no courses, return default
      if (courseIds.length === 0) {
        return {
          totalCourses: 0,
          totalStudents: 0,
          topCourse: null,
          averageCompletionRate: 0,
        };
      }

      // Total students (unique)
      const enrollments = await this.prisma.enrollment.findMany({
        where: { courseId: { in: courseIds } },
        select: { userId: true },
        distinct: ['userId'],
      });

      const totalStudents = enrollments.length;

      // Top course (most enrollments)
      const topCourseData = await this.prisma.enrollment.groupBy({
        by: ['courseId'],
        where: { courseId: { in: courseIds } },
        _count: { courseId: true },
        orderBy: { _count: { courseId: 'desc' } },
        take: 1,
      });

      let topCourse: string | null = null;

      if (topCourseData.length > 0) {
        const course = await this.prisma.course.findUnique({
          where: { id: topCourseData[0].courseId },
          select: { title: true },
        });

        topCourse = course?.title || null;
      }

      // Progress
      const lessons = await this.prisma.lesson.findMany({
        where: { courseId: { in: courseIds } },
        select: { id: true },
      });

      const lessonIds = lessons.map((l) => l.id);

      const completed = await this.prisma.progress.count({
        where: {
          lessonId: { in: lessonIds },
          completed: true,
        },
      });

      const total = await this.prisma.progress.count({
        where: {
          lessonId: { in: lessonIds },
        },
      });

      let averageCompletionRate = 0;

      if (total > 0) {
        averageCompletionRate = Math.round((completed / total) * 100);
      }

      return {
        totalCourses,
        totalStudents,
        topCourse,
        averageCompletionRate,
      };
    } catch (error) {
      this.logger.log('failed to featch instructor Dashbpard');
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to fetch instructor dashboard',
      );
    }
  }
}
