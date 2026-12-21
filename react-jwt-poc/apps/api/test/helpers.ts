// Rol: utilidades compartidas por los tests e2e (levantar la app, login, resetear la DB, tokens vencidos).
// Capa: tooling de tests.
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { config } from '../src/config.js';

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export async function loginFull(app: INestApplication, email: string, password: string): Promise<Tokens> {
  const res = await request(app.getHttpServer()).post('/api/auth/login').send({ email, password }).expect(200);
  return { accessToken: res.body.accessToken, refreshToken: res.body.refreshToken };
}

export async function login(app: INestApplication, email: string, password: string): Promise<string> {
  return (await loginFull(app, email, password)).accessToken;
}

// Deja la DB como recién sembrada: roles originales y sin sesiones. Cada test arranca igual.
export async function resetDb(app: INestApplication) {
  const prisma = app.get(PrismaService);
  await prisma.refreshToken.deleteMany();
  await prisma.user.update({ where: { email: 'admin@lab.dev' }, data: { role: 'ADMIN' } });
  await prisma.user.update({ where: { email: 'operador@lab.dev' }, data: { role: 'OPERATOR' } });
}

// Firma un access token con `exp` en el pasado, para no tener que esperar 1 minuto en los tests.
export function expiredAccessToken(payload: { sub: string; email: string; role: string; tokenVersion?: number }) {
  const now = Math.floor(Date.now() / 1000);
  return new JwtService({ secret: config.jwtSecret }).sign({ ...payload, iat: now - 120, exp: now - 60 });
}
