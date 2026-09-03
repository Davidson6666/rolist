import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import database from '../config/database';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
      };
    }
  }
}

export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  try {
    const decoded = verifyToken(token);
    const user = await database.query('SELECT banido FROM users WHERE id = $1', [decoded.userId]);
    if (user.rows.length === 0 || user.rows[0].banido) {
      return res.status(403).json({ error: 'Esta conta está bloqueada.' });
    }
    req.user = { id: decoded.userId };
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido' });
  }
};
