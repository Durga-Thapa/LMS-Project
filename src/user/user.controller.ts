import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from 'src/auth/jwt-aith-guards';
import { RoleGuard } from 'src/common/guard/role.guard';
import { Roles } from 'src/common/guard/role.decorator';
import { Role } from 'src/common/role.enum';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @ApiBearerAuth()
  @Get('me/continue-learning')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.STUDENT)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get the next lesson the student should continue learning',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the next lesson info or null if none',
  })
  @ApiResponse({ status: 403, description: 'Forbidden. User is not a student' })
  continueLearning(
    @Req() req: Request & { user: { id: string; role: 'STUDENT' } },
  ) {
    return this.userService.continueLearning(req.user.id);
  }
}
