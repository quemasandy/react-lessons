// Rol: módulo de autenticación. Registra JwtModule y exporta lo que otros módulos necesitan.
// Capa: module de Nest.
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { config } from '../config.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { RolesGuard } from './roles.guard.js';

@Module({
  imports: [
    JwtModule.register({
      secret: config.jwtSecret,
      // Toda firma usa este TTL; verifyAsync rechazará el token cuando pase `exp`.
      signOptions: { expiresIn: config.accessTokenTtlSeconds, algorithm: 'HS256' },
      // Fijar el algoritmo al verificar evita ataques de "algorithm confusion" (p. ej. alg: none).
      verifyOptions: { algorithms: ['HS256'] },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AccessTokenGuard, RolesGuard],
  // Exportamos JwtModule y los guards para que otros módulos puedan usar @UseGuards(...).
  exports: [JwtModule, AccessTokenGuard, RolesGuard],
})
export class AuthModule {}
