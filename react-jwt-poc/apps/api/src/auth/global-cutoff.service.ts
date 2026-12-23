// Rol: corte global. Decide si un access token (por su iat) o una sesión (por su fecha) quedó por
// debajo de la fecha de corte. Guarda el corte en la DB y lo mantiene en memoria.
// Capa: service (provider) de Nest; lo usan AccessTokenGuard, RefreshTokenService y el panel de admin.
import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { config } from '../config.js';
import { ServerEventsService } from '../events/server-events.service.js';

export type CutoffMode = 'REFRESH' | 'LOGIN';

const SETTINGS_ID = 1;

// `iat` tiene precisión de SEGUNDOS. Si el corte tuviera milisegundos, un token emitido 300 ms después
// del corte (mismo segundo) tendría iat < corte y sería rechazado una y otra vez: un bucle de refresh.
const toWholeSeconds = (date: Date) => Math.floor(date.getTime() / 1000);
const latest = (a: Date | null | undefined, b: Date) => (a && a > b ? a : b);

@Injectable()
export class GlobalCutoffService implements OnModuleInit {
  private accessCutoffSec: number | null = null;
  private sessionsCutoff: Date | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly events: ServerEventsService,
  ) {}

  async onModuleInit() {
    await this.reload();
  }

  // Se lee de la DB al arrancar y tras cada cambio. Entre medio, el guard solo mira memoria: 0 queries.
  // Con varias instancias, cada una tiene su copia: hay que avisarles (pub/sub) o releer cada N segundos.
  async reload() {
    const row = await this.prisma.globalSetting.findUnique({ where: { id: SETTINGS_ID } });
    let access = row?.accessTokensValidAfter ?? null;
    if (config.tokensValidAfter) access = latest(access, new Date(config.tokensValidAfter));
    this.accessCutoffSec = access ? toWholeSeconds(access) : null;
    this.sessionsCutoff = row?.sessionsValidAfter ?? null;
  }

  isAccessTokenBeforeCutoff(iat: number): boolean {
    return this.accessCutoffSec !== null && iat < this.accessCutoffSec;
  }

  isSessionBeforeCutoff(createdAt: Date): boolean {
    return this.sessionsCutoff !== null && createdAt < this.sessionsCutoff;
  }

  snapshot() {
    return {
      accessTokensValidAfter: this.accessCutoffSec === null ? null : new Date(this.accessCutoffSec * 1000).toISOString(),
      accessTokensValidAfterIat: this.accessCutoffSec,
      sessionsValidAfter: this.sessionsCutoff?.toISOString() ?? null,
    };
  }

  // REFRESH: todos los access tokens actuales mueren, pero las sesiones siguen → el cliente refresca solo.
  // LOGIN: además mueren todas las sesiones → todos vuelven a escribir su contraseña.
  async cut(mode: CutoffMode) {
    const now = new Date();
    const current = await this.prisma.globalSetting.findUnique({ where: { id: SETTINGS_ID } });
    // El corte solo avanza: retrocederlo devolvería la validez a tokens que ya se dieron por muertos.
    const data = {
      // Truncado al segundo para compararlo con `iat`. Costo: lo emitido en este mismo segundo, justo antes
      // del corte, sobrevive (≤ 1 s de "fuga"). Es el precio de no meter a todos en un bucle de refresh.
      accessTokensValidAfter: latest(current?.accessTokensValidAfter, new Date(toWholeSeconds(now) * 1000)),
      // createdAt tiene milisegundos, así que aquí no hace falta truncar.
      ...(mode === 'LOGIN' ? { sessionsValidAfter: latest(current?.sessionsValidAfter, now) } : {}),
    };
    await this.prisma.globalSetting.upsert({ where: { id: SETTINGS_ID }, create: { id: SETTINGS_ID, ...data }, update: data });
    await this.reload();
    // 07: todos los clientes conectados refrescan (con jitter) en vez de esperar a su próxima request.
    this.events.broadcast('GLOBAL_CUTOFF');
    return this.snapshot();
  }
}
