import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-aith-guards';
import { Roles } from 'src/common/guard/role.decorator';
import { RoleGuard } from 'src/common/guard/role.guard';
import { Role } from 'src/common/role.enum';
import { EnrollmentService } from './enrollment.service';
import { ApiOperation, ApiParam } from '@nestjs/swagger';

@Controller('courses')
export class EnrollmentController {
  constructor(private enrollmentService: EnrollmentService) {}

  @Post(':courseId/enroll/:studentId')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.INSTRUCTOR)
  @ApiOperation({ summary: 'Enroll a student in a course (Instructor only)' })
  @ApiParam({ name: 'courseId', description: 'ID of the course' })
  @ApiParam({ name: 'studentId', description: 'ID of the student' })
  enrollment(
    @Req() req: Request & { user: { id: string; role: 'INSTRUCTOR' } },
    @Param('studentId') studentId: string,
    @Param('courseId') courseId: string,
  ) {
    return this.enrollmentService.enroll(studentId, courseId, req.user);
  }

  // get all enrollements courses
  @Get('my-courses')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.STUDENT)
  @ApiOperation({ summary: 'Fetch all courses of the logged-in student' })
  getcourses(@Req() req: Request & { user: { id: string; role: 'STUDENT' } }) {
    return this.enrollmentService.getUserCourses(req.user.id, req.user);
  }
}
