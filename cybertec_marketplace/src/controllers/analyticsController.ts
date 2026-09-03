import { Request, Response } from 'express';
import database from '../config/database';

const ensureVisitsTable = async () => {
  await database.query(`CREATE TABLE IF NOT EXISTS site_visits (
    id BIGSERIAL PRIMARY KEY,
    visitor_id VARCHAR(80) NOT NULL,
    visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(visitor_id, visit_date)
  )`);
};

/** Registra no máximo uma visita por sessão anônima a cada dia. Não armazena IP. */
export const recordVisit = async (req: Request, res: Response) => {
  try {
    const visitorId = String(req.body?.visitor_id || '');
    if (!/^[a-zA-Z0-9_-]{16,80}$/.test(visitorId)) {
      return res.status(400).json({ error: 'Identificador de visita inválido' });
    }

    await ensureVisitsTable();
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
