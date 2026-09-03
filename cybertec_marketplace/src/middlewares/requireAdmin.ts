import { Request, Response, NextFunction } from 'express';
import database from '../config/database';

/**
 * Deve rodar sempre depois de `authenticateToken`. Confere no banco se
 * o usuário logado tem a flag admin = true; se não tiver, corta com 403.
 */
export const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    const result = await database.query('SELECT admin FROM users WHERE id = $1', [userId]);

    if (result.rows.length === 0 || !result.rows[0].admin) {
      return res.status(403).json({ error: 'Não autorizado' });
    }

    next();
  } catch (error) {
    console.error('Erro ao validar admin:', error);
    return res.status(500).json({ error: 'Erro ao validar permissões' });
  }
};
