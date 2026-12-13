import {publicUser} from './public-user';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserByStaffDto } from './dtos/create-user-by-staff.dto';
import { UpdateUserRolesDto } from '../role/update-user-roles.dto';
import { UpdateUserProfileDto } from './dtos/update-user-profile.dto';
import { CompleteUpmProfileDto } from './dtos/complete-upm-profile.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

interface AuthenticatedRequest {user?: {sub?:string; id?:string}}

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async getUserViewStaffStats() {
    return this.userService.getUserViewStaffStats();
  }

  @Post('creator')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createUserByStaff(@Body() dto: CreateUserByStaffDto) {
    return this.userService.createUserByStaff(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async findAll(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.userService.findAllPaginated(Number(page), Number(limit));
  }

  @Patch('me/complete-upm-profile')
  @UseGuards(JwtAuthGuard)
  async completeUpmProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CompleteUpmProfileDto,
  ) {
    const userId = req.user?.sub ?? req.user?.id;

    if (!userId) {
      throw new UnauthorizedException('USER_ID_NOT_FOUND_IN_TOKEN');
    }

    return this.userService.completeUpmProfile(userId, dto);
  }

  @Patch('me/profile')
  @UseGuards(JwtAuthGuard)
  async updateMyProfile(@Req() req: AuthenticatedRequest, @Body() dto: UpdateUserProfileDto) {
    const userId = req.user?.sub ?? req.user?.id;

    if (!userId) {
      throw new UnauthorizedException('USER_ID_NOT_FOUND_IN_TOKEN');
    }

    return this.userService.updateProfile(userId, dto, false);
  }

  @Patch(':id/toggle-active')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async toggleUserActive(@Param('id') id: string) {
    return this.userService.toggleUserActive(id);
  }

  @Patch(':id/reset-password')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async resetPasswordByStaff(@Param('id') id: string) {
    return this.userService.resetPasswordByStaff(id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async findById(@Param('id') id: string) {
    const user=await this.userService.findById(id);
    return user ? publicUser(user) : null;
  }

  @Patch(':id/roles')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateUserRoles(
    @Param('id') id: string,
    @Body() dto: UpdateUserRolesDto,
  ) {
    return this.userService.updateUserRoles(id, dto.roleIds);
  }

  @Patch(':id/profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateProfile(
    @Param('id') id: string,
    @Body() dto: UpdateUserProfileDto,
  ) {
    return this.userService.updateProfile(id, dto, true);
  }
}
