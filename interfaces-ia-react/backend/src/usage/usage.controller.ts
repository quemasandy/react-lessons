import { Controller, Get } from '@nestjs/common';
import { UsageService } from './usage.service.js';

// Vista de costo: GET /api/usage.
@Controller('usage')
export class UsageController {
  constructor(private readonly usage: UsageService) {}

  @Get()
  summary() {
    return this.usage.summary();
  }
}
