import { Controller, Get, Param } from '@nestjs/common';
import { AuditService } from './audit.service.js';

// Bitácoras de decisiones de pstack: GET /api/audit-logs y GET /api/audit-logs/:id.
@Controller('audit-logs')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get()
  list() {
    return this.audit.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.audit.get(id);
  }
}
