// Rol: lógica de autenticación: verificar credenciales y emitir el access token.
// Capa: service (provider) de Nest. No sabe nada de HTTP.
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { verifyPassword } from '../common/password.js';
import { config } from '../config.js';
import type { AccessTokenPayload, Role } from './auth.types.js';
import { unauthorized } from './auth-errors.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Mismo mensaje para "no existe" y "contraseña mala": no revelamos qué emails están registrados.
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw unauthorized('INVALID_CREDENTIALS', 'Credenciales inválidas');
    }

    // Foto del usuario EN ESTE MOMENTO. Lo que pase después en la DB no cambia este token.
    const payload: AccessTokenPayload = { sub: String(user.id), email: user.email, role: user.role as Role };
    const accessToken = await this.jwt.signAsync(payload);

    return { accessToken, tokenType: 'Bearer', expiresIn: config.accessTokenTtlSeconds };
  }

  async findUser(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, updatedAt: true },
    });
  }
}
