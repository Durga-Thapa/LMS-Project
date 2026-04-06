import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from 'src/auth/jwt-aith-guards';
import { RoleGuard } from 'src/common/guard/role.guard';
import { Roles } from 'src/common/guard/role.decorator';
import { Role } from 'src/common/role.enum';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('instructor')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('dashboard')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.INSTRUCTOR)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get instructor dashboard',
    description:
      'Fetches the dashboard for the instructor, including total courses, students, top course, and average completion rate.',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns instructor dashboard stats',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. User is not an instructor',
  })
  getDashboard(
    @Req() req: Request & { user: { id: string; role: 'INSTRUCTOR' } },
  ) {
    return this.dashboardService.getDashboard(req.user);
  }
}
