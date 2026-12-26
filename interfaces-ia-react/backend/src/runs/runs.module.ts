import { Module } from '@nestjs/common';
import { LlmModule } from '../llm/llm.module.js';
import { SkillsModule } from '../skills/skills.module.js';
import { RunsController } from './runs.controller.js';
import { RunsService } from './runs.service.js';

// Lanzar una skill y seguir su respuesta en vivo.
@Module({
  imports: [SkillsModule, LlmModule],
  controllers: [RunsController],
  providers: [RunsService],
})
export class RunsModule {}
