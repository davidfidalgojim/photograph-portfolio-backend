import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  findByName(name: string): Promise<Role | null> {
    return this.roleRepository.findOne({ where: { name } });
  }

  async findOrCreate(name: string): Promise<Role> {
    const existingRole = await this.findByName(name);

    if (existingRole) {
      return existingRole;
    }

    const role = this.roleRepository.create({ name });
    return this.roleRepository.save(role);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({
      order: {
        name: 'ASC',
      },
    });
  }

  async findByIds(ids: string[]): Promise<Role[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.roleRepository.findByIds(ids);
  }

  async seedDefaultRoles(): Promise<void> {
    await this.findOrCreate('participant');
    await this.findOrCreate('admin');
    await this.findOrCreate('organizer');
  }
}
