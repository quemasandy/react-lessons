import {
  type BeforeApplicationShutdown,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { type Observable, ReplaySubject } from 'rxjs';
import {
  type ChatMessage,
  LLM_PROVIDER,
  type LlmProvider,
  LlmProviderError,
  type TokenUsage,
} from '../llm/llm-provider.js';
import type { Skill } from '../skills/skill.types.js';
import { SkillsService } from '../skills/skills.service.js';
import type { RunCreated, RunEvent, RunStatus } from './run.types.js';

// Cuánto tiempo se recuerda una corrida terminada antes de borrarla de memoria.
const KEEP_FINISHED_MS = 10 * 60 * 1000;

// Una corrida en memoria. Todavía no hay base de datos: eso llega con el historial.
interface Run {
  id: string;
  skill: string;
  status: RunStatus;
  // ReplaySubject guarda todos los eventos: quien se conecte tarde los recibe desde el inicio.
  events: ReplaySubject<RunEvent>;
  // Permite cancelar la llamada al modelo.
  abort: AbortController;
}

@Injectable()
export class RunsService implements BeforeApplicationShutdown {
  private readonly logger = new Logger(RunsService.name);
  private readonly runs = new Map<string, Run>();

  constructor(
    private readonly skills: SkillsService,
    // El proveedor llega por su token: este servicio no sabe si es NVIDIA o el de prueba.
    @Inject(LLM_PROVIDER) private readonly llm: LlmProvider,
  ) {}

  // Arranca una corrida y responde de inmediato; el texto llega después por el stream.
  async start(skillName: string, input: string): Promise<RunCreated> {
    // Si la skill no existe, SkillsService lanza un 404 antes de crear nada.
    const skill = await this.skills.get(skillName);
    const run: Run = {
      id: randomUUID(),
      skill: skill.name,
      status: 'running',
      events: new ReplaySubject<RunEvent>(),
      abort: new AbortController(),
    };
    this.runs.set(run.id, run);

    run.events.next({
      type: 'start',
      data: {
        runId: run.id,
        skill: skill.name,
        provider: this.llm.name,
        model: this.llm.model,
      },
    });

    // No se espera con await: la respuesta HTTP sale ya y el modelo sigue en segundo plano.
    void this.consume(run, buildMessages(skill, input));

    return {
      id: run.id,
      skill: skill.name,
      provider: this.llm.name,
      model: this.llm.model,
    };
  }

  // Los eventos de una corrida, para el endpoint SSE.
  stream(id: string): Observable<RunEvent> {
    return this.find(id).events.asObservable();
  }

  // Detiene una corrida. Si ya terminó, no pasa nada.
  cancel(id: string): void {
    const run = this.find(id);
    if (run.status === 'running') run.abort.abort();
  }

  // Al apagar la app, cierra los streams abiertos para que el servidor no se quede esperando.
  beforeApplicationShutdown(): void {
    for (const run of this.runs.values()) {
      run.abort.abort();
      run.events.complete();
    }
  }

  private find(id: string): Run {
    const run = this.runs.get(id);
    if (!run) throw new NotFoundException('La corrida no existe o ya expiró');
    return run;
  }

  // Lee los trozos del proveedor y los convierte en eventos para el navegador.
  private async consume(run: Run, messages: ChatMessage[]): Promise<void> {
    const startedAt = Date.now();
    let usage: TokenUsage | null = null;

    try {
      for await (const chunk of this.llm.streamChat(
        { messages },
        run.abort.signal,
      )) {
        if (chunk.type === 'text')
          run.events.next({ type: 'token', data: { text: chunk.text } });
        else usage = chunk.usage;
      }
      run.status = run.abort.signal.aborted ? 'cancelled' : 'completed';
      run.events.next({
        type: 'done',
        data: { reason: run.status, durationMs: Date.now() - startedAt, usage },
      });
    } catch (error) {
      if (run.abort.signal.aborted) {
        // fetch lanza un error al cancelarse: eso es una cancelación, no un fallo.
        run.status = 'cancelled';
        run.events.next({
          type: 'done',
          data: {
            reason: 'cancelled',
            durationMs: Date.now() - startedAt,
            usage,
          },
        });
      } else {
        run.status = 'failed';
        // Solo se muestran mensajes propios; un error inesperado no expone detalles internos.
        const message =
          error instanceof LlmProviderError
            ? error.message
            : 'La corrida falló de forma inesperada.';
        if (!(error instanceof LlmProviderError)) this.logger.error(error);
        run.events.next({ type: 'run-error', data: { message } });
      }
    } finally {
      // complete() cierra el stream SSE en el navegador.
      run.events.complete();
      // unref() evita que este temporizador mantenga vivo el proceso.
      setTimeout(() => this.runs.delete(run.id), KEEP_FINISHED_MS).unref();
    }
  }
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
