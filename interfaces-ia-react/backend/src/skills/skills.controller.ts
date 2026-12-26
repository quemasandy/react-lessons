import { Controller, Get } from '@nestjs/common';
import { SkillsService } from './skills.service.js';

// Catálogo de skills para la pantalla: GET /api/skills.
@Controller('skills')
export class SkillsController {
  constructor(private readonly skills: SkillsService) {}

  @Get()
  list() {
    // Solo nombre y descripción: las instrucciones se quedan en el backend.
    return this.skills.list();
  }
}
