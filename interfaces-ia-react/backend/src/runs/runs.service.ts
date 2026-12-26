import {
  type BeforeApplicationShutdown,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  type OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { type Observable, ReplaySubject } from 'rxjs';
import type { Repository } from 'typeorm';
import type { Env } from '../config/env.js';
import {
  type ChatMessage,
  LLM_PROVIDER,
  type LlmProvider,
  LlmProviderError,
  type TokenUsage,
} from '../llm/llm-provider.js';
import type { Skill } from '../skills/skill.types.js';
import { SkillsService } from '../skills/skills.service.js';
import { estimateCostUsd, estimateTokens } from '../usage/pricing.js';
import { UsageService } from '../usage/usage.service.js';
import { RunEntity, type RunStatus } from './run.entity.js';
import type { RunCreated, RunDone, RunEvent } from './run.types.js';

// Cuánto tiempo se guardan en memoria los eventos de una corrida terminada,
// para quien se conecte tarde al stream. La corrida en sí queda en SQLite.
const KEEP_FINISHED_MS = 10 * 60 * 1000;

// Una corrida en curso o recién terminada, en memoria.
interface LiveRun {
  entity: RunEntity;
  // ReplaySubject guarda todos los eventos: quien se conecte tarde los recibe desde el inicio.
  events: ReplaySubject<RunEvent>;
  // Permite cancelar la llamada al modelo.
  abort: AbortController;
}

@Injectable()
export class RunsService implements OnModuleInit, BeforeApplicationShutdown {
  private readonly logger = new Logger(RunsService.name);
  private readonly live = new Map<string, LiveRun>();
  private readonly maxOutputTokens: number;

  constructor(
    private readonly skills: SkillsService,
    private readonly usage: UsageService,
    @InjectRepository(RunEntity) private readonly runs: Repository<RunEntity>,
    // El proveedor llega por su token: este servicio no sabe si es NVIDIA o el de prueba.
    @Inject(LLM_PROVIDER) private readonly llm: LlmProvider,
    config: ConfigService<Env, true>,
  ) {
    this.maxOutputTokens = config.get('RUN_MAX_OUTPUT_TOKENS', { infer: true });
  }

  // Al arrancar: las corridas que quedaron "running" son de un backend que se apagó.
  async onModuleInit(): Promise<void> {
    const result = await this.runs.update(
      { status: 'running' },
      { status: 'interrupted', finishedAt: new Date() },
    );
    if (result.affected)
      this.logger.warn(`${result.affected} corridas quedaron interrumpidas`);
  }

  // Arranca una corrida y responde de inmediato; el texto llega después por el stream.
  async start(skillName: string, input: string): Promise<RunCreated> {
    // Primero el tope diario: si se alcanzó, responde 429 sin llamar al modelo.
    await this.usage.assertCanLaunch();
    // Si la skill no existe, SkillsService lanza un 404 antes de crear nada.
    const skill = await this.skills.get(skillName);

    const entity = this.runs.create({
      id: randomUUID(),
      skill: skill.name,
      input,
      output: '',
      status: 'running',
      provider: this.llm.name,
      model: this.llm.model,
      error: null,
      promptTokens: null,
      completionTokens: null,
      totalTokens: null,
      usageEstimated: false,
      estimatedCostUsd: null,
      durationMs: null,
      createdAt: new Date(),
      finishedAt: null,
    });
    // Se guarda ya, así aparece en el historial mientras corre.
    await this.runs.save(entity);

    const run: LiveRun = {
      entity,
      events: new ReplaySubject<RunEvent>(),
      abort: new AbortController(),
    };
    this.live.set(entity.id, run);
    run.events.next({
      type: 'start',
      data: {
        runId: entity.id,
        skill: skill.name,
        provider: this.llm.name,
        model: this.llm.model,
      },
    });

    // No se espera con await: la respuesta HTTP sale ya y el modelo sigue en segundo plano.
    void this.consume(run, buildMessages(skill, input));

    return {
      id: entity.id,
      skill: skill.name,
      provider: this.llm.name,
      model: this.llm.model,
    };
  }

  // Los eventos de una corrida en curso o recién terminada, para el endpoint SSE.
  stream(id: string): Observable<RunEvent> {
    return this.findLive(id).events.asObservable();
  }

  // Detiene una corrida. Si ya terminó, no pasa nada.
  cancel(id: string): void {
    const run = this.findLive(id);
    if (run.entity.status === 'running') run.abort.abort();
  }

  // Al apagar la app, cierra los streams abiertos para que el servidor no se quede esperando.
  beforeApplicationShutdown(): void {
    for (const run of this.live.values()) {
      run.abort.abort();
      run.events.complete();
    }
  }

  private findLive(id: string): LiveRun {
    const run = this.live.get(id);
    if (!run)
      throw new NotFoundException('La corrida no está en curso o ya expiró');
    return run;
  }

  // Lee los trozos del proveedor, los reenvía al navegador y guarda el resultado.
  private async consume(run: LiveRun, messages: ChatMessage[]): Promise<void> {
    const startedAt = Date.now();
    let reportedUsage: TokenUsage | null = null;
    let hitLimit = false;
    let output = '';

    try {
      for await (const chunk of this.llm.streamChat(
        { messages, maxOutputTokens: this.maxOutputTokens },
        run.abort.signal,
      )) {
        if (chunk.type === 'text') {
          output += chunk.text;
          run.events.next({ type: 'token', data: { text: chunk.text } });
        } else if (chunk.type === 'usage') reportedUsage = chunk.usage;
        else if (chunk.reason === 'length') hitLimit = true;
      }
      const status: RunStatus = run.abort.signal.aborted
        ? 'cancelled'
        : hitLimit
          ? 'limit'
          : 'completed';
      await this.finish(run, {
        status,
        output,
        messages,
        reportedUsage,
        startedAt,
      });
    } catch (error) {
      if (run.abort.signal.aborted) {
        // fetch lanza un error al cancelarse: eso es una cancelación, no un fallo.
        await this.finish(run, {
          status: 'cancelled',
          output,
          messages,
          reportedUsage,
          startedAt,
        });
      } else {
        // Solo se muestran mensajes propios; un error inesperado no expone detalles internos.
        const message =
          error instanceof LlmProviderError
            ? error.message
            : 'La corrida falló de forma inesperada.';
        if (!(error instanceof LlmProviderError)) this.logger.error(error);
        await this.finish(run, {
          status: 'failed',
          output,
          messages,
          reportedUsage,
          startedAt,
          error: message,
        });
      }
    } finally {
      // complete() cierra el stream SSE en el navegador.
      run.events.complete();
      // unref() evita que este temporizador mantenga vivo el proceso.
      setTimeout(
        () => this.live.delete(run.entity.id),
        KEEP_FINISHED_MS,
      ).unref();
    }
  }

  // Calcula tokens y costo, guarda la corrida en SQLite y avisa al navegador cómo terminó.
  private async finish(
    run: LiveRun,
    result: {
      status: RunStatus;
      output: string;
      messages: ChatMessage[];
      reportedUsage: TokenUsage | null;
      startedAt: number;
      error?: string;
    },
  ): Promise<void> {
    // Si el proveedor no informó los tokens, se estiman con el texto enviado y recibido.
    const usageEstimated = result.reportedUsage === null;
    const usage: TokenUsage =
      result.reportedUsage ?? estimateUsage(result.messages, result.output);
    const estimatedCostUsd = estimateCostUsd(usage, this.usage.prices);
    const durationMs = Date.now() - result.startedAt;

    Object.assign(run.entity, {
      status: result.status,
      output: result.output,
      error: result.error ?? null,
      promptTokens: usage.promptTokens,
      completionTokens: usage.completionTokens,
      totalTokens: usage.totalTokens,
      usageEstimated,
      estimatedCostUsd,
      durationMs,
      finishedAt: new Date(),
    });

    try {
      await this.runs.save(run.entity);
    } catch (error) {
      // Si no se pudo guardar, el usuario igual ve la respuesta; se registra el problema.
      this.logger.error('No se pudo guardar la corrida en el historial', error);
    }

    if (result.status === 'failed') {
      run.events.next({
        type: 'run-error',
        data: { message: result.error ?? 'La corrida falló.' },
      });
      return;
    }
    const done: RunDone = {
      reason:
        result.status === 'cancelled'
          ? 'cancelled'
          : result.status === 'limit'
            ? 'limit'
            : 'completed',
      durationMs,
      usage,
      usageEstimated,
      estimatedCostUsd,
    };
    run.events.next({ type: 'done', data: done });
  }
}

// Estimación de tokens con el texto de los mensajes y la respuesta.
function estimateUsage(messages: ChatMessage[], output: string): TokenUsage {
  const promptTokens = messages.reduce(
    (n, m) => n + estimateTokens(m.content),
    0,
  );
  const completionTokens = estimateTokens(output);
  return {
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
  };
}

// Convierte una skill y el encargo del usuario en los mensajes para el modelo.
// Esta rebanada no ejecuta herramientas ni subagentes: solo envía las instrucciones.
export function buildMessages(skill: Skill, input: string): ChatMessage[] {
  const system = [
    `Sigue esta skill de pstack llamada "${skill.name}".`,
    'Instrucciones de la skill:',
    '',
    skill.instructions,
    '',
    'En esta corrida no tienes herramientas, archivos ni acceso a un repositorio:',
    'responde solo con texto. Responde en el idioma del usuario.',
  ].join('\n');
  return [
    { role: 'system', content: system },
    { role: 'user', content: input },
  ];
}
