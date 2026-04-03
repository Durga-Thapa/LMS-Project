import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { calculateProgress } from 'src/common/calculateProgress';
import { CourseProgressResponse } from 'src/common/interface/CourseProgressResponse';

@Injectable()
export class ProgressService {
  private readonly logger = new Logger(ProgressService.name);
  constructor(private readonly prisma: PrismaService) {}

  async completeLession(
    userId: string,
    lessonId: string,
    user: { id: string; role: 'STUDENT' },
  ) {
    try {
      if (user.role !== 'STUDENT') {
        throw new ForbiddenException('Only student can allow to complete ');
      }
      this.logger.log('Trying to marking lesson as completed for user');

      const progress = await this.prisma.progress.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        update: { completed: true, completedAt: new Date() },
        create: {
          userId,
          lessonId,
          completed: true,
          completedAt: new Date(),
        },
      });

      return {
        message: 'Lesson marked as completed for user',
        data: progress,
      };
    } catch (error) {
      this.logger.error('Failed to complete lesson', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to complete lesson');
    }
  }

  async getCourseProgress(
    userId: string,
    courseId: string,
    user: { id: string; role: 'STUDENT' },
  ): Promise<CourseProgressResponse> {
    try {
      if (user.role !== 'STUDENT') {
        throw new ForbiddenException(
          'Only Student can allow to fetch courses Progress',
        );
      }
      const lessons = await this.prisma.lesson.findMany({
        where: { courseId },
        select: { id: true },
      });
      const lessonIds = lessons.map((l) => l.id);
      const totalLessons = lessonIds.length;

      const completedLessons = await this.prisma.progress.count({
        where: {
          userId,
          lessonId: { in: lessonIds },
          completed: true,
        },
      });
      const progress = calculateProgress(completedLessons, totalLessons);

      return {
        courseId,
        progress,
        completedLessons,
        totalLessons,
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to fetch courses progress',
      );
    }
  }
}
