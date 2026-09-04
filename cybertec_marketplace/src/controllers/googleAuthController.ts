import { Request, Response } from 'express';
import { randomBytes, timingSafeEqual } from 'crypto';
import database from '../config/database';
import { env } from '../config/env';
import { hashPassword } from '../utils/hash';
import { generateToken } from '../utils/jwt';

const frontendUrl = () => env.CORS_ORIGIN.split(',')[0].trim();
const configured = () => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_OAUTH_REDIRECT_URI);

const redirectError = (res: Response, message: string) => {
  const url = new URL(frontendUrl());
  url.hash = `google_auth_error=${encodeURIComponent(message)}`;
  return res.redirect(url.toString());
};

const getCookie = (req: Request, name: string) => req.headers.cookie
  ?.split(';')
  .map((item) => item.trim())
  .find((item) => item.startsWith(`${name}=`))
  ?.slice(name.length + 1);

const sameState = (received: string, expected?: string) => {
  if (!expected || received.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(received), Buffer.from(expected));
};

export const startGoogleAuth = (_req: Request, res: Response) => {
  if (!configured()) return redirectError(res, 'Login com Google ainda não está configurado.');
  const state = randomBytes(32).toString('base64url');
  res.cookie('rolist_google_oauth_state', state, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000,
    path: '/api/auth/google',
  });

  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', env.GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri', env.GOOGLE_OAUTH_REDIRECT_URI);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('prompt', 'select_account');
  return res.redirect(url.toString());
};

export const finishGoogleAuth = async (req: Request, res: Response) => {
  try {
    const code = String(req.query.code || '');
    const state = String(req.query.state || '');
    const cookieState = getCookie(req, 'rolist_google_oauth_state');
    res.clearCookie('rolist_google_oauth_state', { path: '/api/auth/google' });
    if (!code || !state || !sameState(state, cookieState)) return redirectError(res, 'Não foi possível validar o login com Google.');
    if (!configured()) return redirectError(res, 'Login com Google ainda não está configurado.');

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.GOOGLE_OAUTH_REDIRECT_URI,
        grant_type: 'authorization_code',
      }),
    });
    const tokens = await tokenResponse.json() as { access_token?: string };
    if (!tokenResponse.ok || !tokens.access_token) return redirectError(res, 'O Google recusou esta autenticação.');

    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = await profileResponse.json() as { email?: string; name?: string; email_verified?: boolean };
    const email = String(profile.email || '').trim().toLowerCase();
    if (!profileResponse.ok || !profile.email_verified || !email) return redirectError(res, 'O Google não confirmou o endereço de e-mail.');

    let user = (await database.query('SELECT id, nome, email, admin, banido FROM users WHERE email = $1', [email])).rows[0];
    if (user?.banido) return redirectError(res, 'Esta conta está bloqueada.');
    if (!user) {
      const name = String(profile.name || email.split('@')[0]).slice(0, 120);
      const passwordHash = await hashPassword(randomBytes(32).toString('base64url'));
      user = (await database.query(
        `INSERT INTO users (email, cpf, nome, senha_hash, tipo_vendedor, reputacao_media, total_vendas, banido, admin, email_verificado)
         VALUES ($1, NULL, $2, $3, 'comum', 0, 0, FALSE, FALSE, TRUE)
         RETURNING id, nome, email, admin, banido`,
        [email, name, passwordHash]
      )).rows[0];
    }

    const url = new URL(frontendUrl());
    url.hash = `google_auth_token=${encodeURIComponent(generateToken(user.id))}`;
    return res.redirect(url.toString());
  } catch (error) {
    console.error('Falha no OAuth do Google:', error instanceof Error ? error.message : error);
    return redirectError(res, 'Não foi possível concluir o login com Google.');
  }
};
