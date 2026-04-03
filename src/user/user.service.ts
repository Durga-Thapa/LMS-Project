import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

type NextLesson = {
  id: string;
  courseId: string;
  title: string;
  content: string;
  order: number;
};
@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);
  constructor(private readonly prisma: PrismaService) {}

  async continueLearning(userId: string): Promise<NextLesson[]> {
    try {
      this.logger.log(`Fetching continue learning for user ${userId}`);

      //  Get enrolled courses with lessons
      const enrollments = await this.prisma.enrollment.findMany({
        where: { userId },
        include: {
          course: {
            include: {
              lessons: {
                orderBy: { id: 'asc' },
                select: {
                  id: true,
                  title: true,
                  content: true,
                  order: true,
                },
              },
            },
          },
        },
      });

      const result: NextLesson[] = [];

      // 3. Find the next uncompleted lesson for each course
      for (const enrollment of enrollments) {
        const course = enrollment.course;
        if (!course?.lessons || course.lessons.length === 0) continue;

        let nextLesson: NextLesson | null = null;

        for (const lesson of course.lessons) {
          const progress = await this.prisma.progress.findUnique({
            where: {
              userId_lessonId: {
                userId,
                lessonId: lesson.id,
              },
            },
          });

          if (!progress || !progress.completed) {
            nextLesson = {
              id: lesson.id,
              courseId: course.id,
              title: lesson.title,
              content: lesson.content,
              order: lesson.order,
            };
            break;
          }
        }

        if (nextLesson) {
          result.push(nextLesson);
        }
      }

      this.logger.log(`Continue learning fetched for user ${userId}`);
      return result;
    } catch (error) {
      this.logger.error(
        `Failed to fetch continue learning for user ${userId}`,
        error,
      );
      throw new InternalServerErrorException(
        'Failed to fetch continue learning',
      );
    }
  }
}
