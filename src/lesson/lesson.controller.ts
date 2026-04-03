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

@Controller('courses/:courseId/lessons')
export class LessonController {
  constructor(private lessonService: LessonService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.INSTRUCTOR)
  createLesson(
    @Body() Dto: CreateLessonDto,
    @Param('courseId') courseId: string,
    @Req() req: Request & { user: { id: string; role: 'INSTRUCTOR' } },
  ) {
    return this.lessonService.createLesson(Dto, courseId, req.user);
  }

  @Get()
  getAllLessons(@Param('courseId') courseId: string) {
    return this.lessonService.getAllLesson(courseId);
  }
}
