import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { UserService } from '../user/user.service';
import { RoleService } from '../role/role.service';

@Injectable()
export class BootstrapService {
  constructor(
    private readonly userService: UserService,
    private readonly roleService: RoleService,
  ) {}

  async createDefaultAdmin() {
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
    const adminUsername = process.env.DEFAULT_ADMIN_USERNAME;
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;

    if (!adminEmail || !adminUsername || !adminPassword) {
      return;
    }

    const existingAdmin = await this.userService.findByEmail(adminEmail);

    if (existingAdmin) {
      return;
    }

    const adminRole = await this.roleService.findOrCreate('admin');

    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    await this.userService.create({
      name: 'System',
      surname: 'Administrator',
      username: adminUsername,
      email: adminEmail.toLowerCase(),
      password: hashedPassword,
      roles: [adminRole],

      isEmailVerified: true,
      isActive: true,
      mustChangePassword: false,
    });

    console.log('✅ Default admin created');
  }
}
