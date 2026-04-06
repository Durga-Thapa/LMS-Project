import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { LessonService } from './lesson.service';
import { JwtAuthGuard } from 'src/auth/jwt-aith-guards';
import { RoleGuard } from 'src/common/guard/role.guard';
import { CreateLessonDto } from './Dto/createLessonDto';
import { Roles } from 'src/common/guard/role.decorator';
import { Role } from 'src/common/role.enum';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';

@ApiTags('Lessons')
@Controller('courses/:courseId/lessons')
export class LessonController {
  constructor(private lessonService: LessonService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.INSTRUCTOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a lesson for a course' })
  @ApiParam({ name: 'courseId', type: String })
  @ApiResponse({ status: 201, description: 'Lesson created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  createLesson(
    @Body() dto: CreateLessonDto,
    @Param('courseId') courseId: string,
    @Req() req: Request & { user: { id: string; role: 'INSTRUCTOR' } },
  ) {
    return this.lessonService.createLesson(dto, courseId, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all lessons of a course' })
  @ApiParam({ name: 'courseId', type: String })
  @ApiResponse({ status: 200, description: 'List of lessons' })
  getAllLessons(@Param('courseId') courseId: string) {
    return this.lessonService.getAllLesson(courseId);
  }
}
