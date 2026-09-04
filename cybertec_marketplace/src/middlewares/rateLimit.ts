import { Request, Response, NextFunction } from 'express';

// Simples rate limiting em memória
interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

interface RateLimitOptions {
  windowMs: number; // Janela de tempo em ms
  maxRequests: number; // Número máximo de requisições
  keyPrefix?: string; // Evita que limites de rotas diferentes compartilhem contador
  keyGenerator?: (req: Request) => string; // Como gerar a chave
  message?: string;
}

export const rateLimit = (options: RateLimitOptions) => {
  const {
    windowMs,
    maxRequests,
    keyPrefix = 'default',
    keyGenerator = (req: Request) => req.ip || 'unknown',
    message = 'Muitas requisições, tente novamente mais tarde',
  } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${keyPrefix}:${keyGenerator(req)}`;
    const now = Date.now();

    // Inicializa ou limpa a entrada
    if (!store[key] || store[key].resetTime < now) {
      store[key] = {
        count: 0,
        resetTime: now + windowMs,
      };
    }

    store[key].count++;

    // Adiciona headers de rate limit
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - store[key].count));
    res.setHeader('X-RateLimit-Reset', store[key].resetTime);

    if (store[key].count > maxRequests) {
      return res.status(429).json({
        error: message,
        retryAfter: Math.ceil((store[key].resetTime - now) / 1000),
      });
    }

    next();
  };
};

// Middleware específico para login (mais restritivo)
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  maxRequests: 5, // 5 tentativas
  keyPrefix: 'password-login',
  message: 'Muitas tentativas de login, tente novamente em 15 minutos',
});

// Middleware específico para registro
export const registerRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  maxRequests: 3, // 3 registros por hora
  keyPrefix: 'register',
  message: 'Muitos registros do mesmo IP, tente novamente em 1 hora',
});

// Middleware geral para API
export const apiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  maxRequests: 100, // 100 requisições por minuto
  keyPrefix: 'api',
});

// Limpar store periodicamente para evitar memory leak
setInterval(() => {
  const now = Date.now();
  for (const key in store) {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  }
}, 60 * 1000); // Limpar a cada minuto
