import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LlmModule } from '../llm/llm.module.js';
import { SkillsModule } from '../skills/skills.module.js';
import { UsageModule } from '../usage/usage.module.js';
import { RunHistoryService } from './run-history.service.js';
import { RunEntity } from './run.entity.js';
import { RunsController } from './runs.controller.js';
import { RunsService } from './runs.service.js';

// Lanzar una skill, seguir su respuesta en vivo y consultar el historial.
@Module({
  imports: [
    TypeOrmModule.forFeature([RunEntity]),
    SkillsModule,
    LlmModule,
    UsageModule,
  ],
  controllers: [RunsController],
  providers: [RunsService, RunHistoryService],
})
export class RunsModule {}
