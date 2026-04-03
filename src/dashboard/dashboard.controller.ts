import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from 'src/auth/jwt-aith-guards';
import { RoleGuard } from 'src/common/guard/role.guard';
import { Roles } from 'src/common/guard/role.decorator';
import { Role } from 'src/common/role.enum';

@Controller('instructor')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('dashboard')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.INSTRUCTOR)
  getDashboard(
    @Req() req: Request & { user: { id: string; role: 'INSTRUCTOR' } },
  ) {
    return this.dashboardService.getDashboard(req.user);
  }
}
