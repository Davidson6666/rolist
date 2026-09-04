import { Request, Response } from 'express';
import database from '../config/database';

/** Registra no máximo uma visita por sessão anônima a cada dia. Não armazena IP. */
export const recordVisit = async (req: Request, res: Response) => {
  try {
    const visitorId = String(req.body?.visitor_id || '');
    if (!/^[a-zA-Z0-9_-]{16,80}$/.test(visitorId)) {
      return res.status(400).json({ error: 'Identificador de visita inválido' });
    }

    await database.query(
      'INSERT INTO site_visits (visitor_id) VALUES ($1) ON CONFLICT (visitor_id, visit_date) DO NOTHING',
      [visitorId]
    );
    return res.status(204).send();
  } catch (error) {
    console.error('Erro ao registrar visita:', error);
    return res.status(500).json({ error: 'Erro ao registrar visita' });
  }
};
