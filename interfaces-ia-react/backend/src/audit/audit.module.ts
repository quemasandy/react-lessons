import { Module } from '@nestjs/common';
import { AuditController } from './audit.controller.js';
import { AuditService } from './audit.service.js';

// Entender: leer la bitácora que deja pstack y marcar las decisiones sin evidencia.
@Module({
  controllers: [AuditController],
  providers: [AuditService],
})
export class AuditModule {}
