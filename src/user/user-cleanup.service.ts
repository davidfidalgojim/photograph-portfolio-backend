import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UserCleanupService {
  private readonly logger = new Logger(UserCleanupService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async deleteUnverifiedUsers() {
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - 24);

    const usersToDelete = await this.userRepository.find({
      where: {
        isEmailVerified: false,
        createdAt: LessThan(cutoffDate),
      },
    });

    if (usersToDelete.length === 0) {
      this.logger.log('No hay usuarios para eliminar');
      return;
    }

    await this.userRepository.remove(usersToDelete);

    this.logger.log(
      `Eliminados ${usersToDelete.length} usuarios no verificados`,
    );
  }
}
