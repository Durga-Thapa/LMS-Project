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
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Progress')
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post('lesson/:lessonId/complete')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.STUDENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mark lesson as completed' })
  @ApiParam({ name: 'lessonId', type: String })
  @ApiResponse({ status: 200, description: 'Lesson completed' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get course progress' })
  @ApiParam({ name: 'courseId', type: String })
  @ApiResponse({ status: 200, description: 'Course progress fetched' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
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
