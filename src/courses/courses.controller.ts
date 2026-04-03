import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { JwtAuthGuard } from 'src/auth/jwt-aith-guards';
import { RoleGuard } from 'src/common/guard/role.guard';
import { Roles } from 'src/common/guard/role.decorator';
import { Role } from 'src/common/role.enum';
import { CreateCourseDto } from './Dto/createCourseDto';
import { ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';

@Controller('courses')
export class CoursesController {
  constructor(private coursesService: CoursesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.INSTRUCTOR)
  @ApiOperation({ summary: 'Create a new course (Instructor only)' })
  @ApiBody({ type: CreateCourseDto })
  @ApiResponse({ status: 201, description: 'Course created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Not an instructor' })
  create(
    @Body() Dto: CreateCourseDto,
    @Req() req: Request & { user: { id: string; role: 'INSTRUCTOR' } },
  ) {
    return this.coursesService.createCourse(Dto, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all courses' })
  @ApiResponse({ status: 200, description: 'List of courses' })
  getAllCourses() {
    return this.coursesService.getAllCourse();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get course by ID' })
  @ApiParam({ name: 'id', description: 'Course ID' })
  @ApiResponse({ status: 200, description: 'Course found' })
  @ApiResponse({ status: 404, description: 'Course not found' })
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }
}
