import { Request, Response } from 'express';
import database from '../config/database';

const MOTIVOS_VALIDOS = ['anuncio', 'usuario', 'mensagem'];

export const createReport = async (req: Request, res: Response) => {
  try {
    const reportadoPor = req.user?.id;
    const { alvo_tipo, listing_id, usuario_reportado_id, message_id, motivo, descricao } = req.body;

    if (!MOTIVOS_VALIDOS.includes(alvo_tipo)) {
      return res.status(400).json({ error: 'alvo_tipo inválido' });
    }
    if (!motivo?.trim()) {
      return res.status(400).json({ error: 'Informe o motivo da denúncia' });
    }
    if (alvo_tipo === 'anuncio' && !listing_id) {
      return res.status(400).json({ error: 'listing_id é obrigatório pra denunciar um anúncio' });
    }
    if (alvo_tipo === 'usuario' && !usuario_reportado_id) {
      return res.status(400).json({ error: 'usuario_reportado_id é obrigatório pra denunciar um usuário' });
    }
    if (alvo_tipo === 'mensagem' && !message_id) {
      return res.status(400).json({ error: 'message_id é obrigatório pra denunciar uma mensagem' });
    }

    const result = await database.query(
      `INSERT INTO reports (reportado_por, alvo_tipo, listing_id, usuario_reportado_id, message_id, motivo, descricao)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        reportadoPor,
        alvo_tipo,
        listing_id || null,
        usuario_reportado_id || null,
        message_id || null,
        motivo.trim(),
        descricao || null,
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar denúncia:', error);
    return res.status(400).json({ error: 'Erro ao criar denúncia' });
  }
};
