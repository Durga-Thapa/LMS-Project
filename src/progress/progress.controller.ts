import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { JwtAuthGuard } from 'src/auth/jwt-aith-guards';
import { RoleGuard } from 'src/common/guard/role.guard';
import { Roles } from 'src/common/guard/role.decorator';
import { Role } from 'src/common/role.enum';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';

@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post('lesson/:lessonId/complete')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.STUDENT)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Mark a lesson as completed',
    description:
      'Allows a student to mark a lesson as completed. The lessonId must be valid and belong to a course the student is enrolled in.',
  })
  @ApiParam({
    name: 'lessonId',
    description: 'ID of the lesson to complete',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Lesson marked as completed successfully',
  })
  @ApiResponse({ status: 403, description: 'Forbidden. User is not a student' })
  completeProgress(
    @Param('lessonId') lessonId: string,
    @Req() req: Request & { user: { id: string; role: 'STUDENT' } },
  ) {
    return this.progressService.completeLession(
      req.user.id,
      lessonId,
      req.user,
    );
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get course progress for a student',
    description:
      'Returns the progress of the student for a specific course including completed lessons and percentage completion.',
  })
  @ApiParam({ name: 'courseId', description: 'ID of the course', type: String })
  @ApiResponse({
    status: 200,
    description: 'Returns progress details of the course',
  })
  @ApiResponse({ status: 403, description: 'Forbidden. User is not a student' })
  @Get('courses/:courseId/progress')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.STUDENT)
  getProgress(
    @Param('courseId') courseId: string,
    @Req() req: Request & { user: { id: string; role: 'STUDENT' } },
  ) {
    return this.progressService.getCourseProgress(
      courseId,
      req.user.id,
      req.user,
    );
  }
}
