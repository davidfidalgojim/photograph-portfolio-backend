import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DomJudgeCredentialsCryptoService } from './domjudge-credentials-crypto.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([]),
  ],
  providers: [DomJudgeCredentialsCryptoService],
  exports: [DomJudgeCredentialsCryptoService],
  controllers: [],
})
export class CryptoAesModule {}
