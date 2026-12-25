// Rol: módulo de autenticación. Registra JwtModule y exporta lo que otros módulos necesitan.
// Capa: module de Nest.
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { config } from '../config.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { RolesGuard } from './roles.guard.js';
import { RefreshTokenService } from './refresh-token.service.js';
import { GlobalCutoffService } from './global-cutoff.service.js';
import { AccessTokenDenylistService } from './access-token-denylist.service.js';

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
  providers: [AuthService, RefreshTokenService, GlobalCutoffService, AccessTokenDenylistService, AccessTokenGuard, RolesGuard],
  // Exportamos los guards (para @UseGuards en otros módulos) y RefreshTokenService (para el panel de admin).
  exports: [JwtModule, AccessTokenGuard, RolesGuard, RefreshTokenService, GlobalCutoffService, AccessTokenDenylistService],
})
export class AuthModule {}
