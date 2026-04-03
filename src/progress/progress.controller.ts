import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { JwtAuthGuard } from 'src/auth/jwt-aith-guards';
import { RoleGuard } from 'src/common/guard/role.guard';
import { Roles } from 'src/common/guard/role.decorator';
import { Role } from 'src/common/role.enum';

@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post('lesson/:lessonId/complete')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.STUDENT)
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
