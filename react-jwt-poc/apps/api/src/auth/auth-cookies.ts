// Rol: escribir y borrar las cookies de sesión (access, refresh y CSRF) con sus atributos de seguridad.
// Capa: utilidad de la capa HTTP; la usa AuthController. No sabe de tokens ni de la DB.
import type { CookieOptions, Response } from 'express';
import { config } from '../config.js';
import { generateOpaqueToken } from '../common/token-crypto.js';

export const COOKIE = {
  access: 'access_token',
  refresh: 'refresh_token',
  csrf: 'csrf_token',
} as const;

// Path acota a qué URLs manda el navegador cada cookie.
const ACCESS_PATH = '/api'; // a toda la API
const REFRESH_PATH = '/api/auth'; // solo a /api/auth/*: el refresh token no viaja en cada request
const CSRF_PATH = '/'; // el front (servido en /) necesita leerla

const base: CookieOptions = {
  // Secure: solo por HTTPS. En producción SIEMPRE true (ver config.cookieSecure).
  secure: config.cookieSecure,
  // Strict: el navegador no la manda en requests iniciadas desde OTRO sitio. Es la primera defensa contra CSRF.
  sameSite: 'strict',
};

export interface SessionCookieValues {
  accessToken: string;
  accessExpiresAt: Date;
  refreshToken: string;
  refreshExpiresAt: Date;
}

export function setSessionCookies(res: Response, v: SessionCookieValues) {
  // httpOnly: JavaScript (incluido un script inyectado por XSS) NO puede leerla con document.cookie.
  res.cookie(COOKIE.access, v.accessToken, {
    ...base,
    httpOnly: true,
    path: ACCESS_PATH,
    // Max-Age alineado con `exp`: el navegador la tira cuando el token ya no sirve.
    maxAge: v.accessExpiresAt.getTime() - Date.now(),
  });
  res.cookie(COOKIE.refresh, v.refreshToken, {
    ...base,
    httpOnly: true,
    path: REFRESH_PATH,
    maxAge: v.refreshExpiresAt.getTime() - Date.now(),
  });
  // Double-submit: esta SÍ es legible por JS. El front la copia en el header X-CSRF-Token; un sitio ajeno no
  // puede leerla, así que no puede fabricar el header. Cambia en cada login/refresh.
  res.cookie(COOKIE.csrf, generateOpaqueToken(), {
    ...base,
    httpOnly: false,
    path: CSRF_PATH,
    maxAge: v.refreshExpiresAt.getTime() - Date.now(),
  });
}

export function clearSessionCookies(res: Response) {
  // Para borrar una cookie hay que repetir el mismo Path con que se creó; si no, el navegador la conserva.
  res.clearCookie(COOKIE.access, { ...base, httpOnly: true, path: ACCESS_PATH });
  res.clearCookie(COOKIE.refresh, { ...base, httpOnly: true, path: REFRESH_PATH });
  res.clearCookie(COOKIE.csrf, { ...base, path: CSRF_PATH });
}
