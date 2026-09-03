import { Request, Response } from 'express';
import database from '../config/database';
import { notify } from '../services/notificationService';

export const createReview = async (req: Request, res: Response) => {
  try {
    const autorId = req.user?.id;
    const { sale_id, avaliado_id, nota, comentario } = req.body;

    if (!avaliado_id || !nota) {
      return res.status(400).json({ error: 'avaliado_id e nota são obrigatórios' });
    }

    if (nota < 1 || nota > 5) {
      return res.status(400).json({ error: 'A nota deve ser entre 1 e 5' });
    }

    if (avaliado_id === autorId) {
      return res.status(400).json({ error: 'Você não pode avaliar a si mesmo' });
    }

    // se a avaliação referencia uma venda, confere se o autor participou dela
    if (sale_id) {
      const venda = await database.query(
        'SELECT * FROM sales WHERE id = $1 AND (vendedor_id = $2 OR comprador_id = $2)',
        [sale_id, autorId]
      );
      if (venda.rows.length === 0) {
        return res.status(403).json({ error: 'Você não participou dessa venda' });
      }
    }

    const result = await database.query(
      `INSERT INTO reviews (sale_id, avaliado_id, autor_id, nota, comentario)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [sale_id || null, avaliado_id, autorId, nota, comentario || null]
    );

    notify({
      usuarioId: avaliado_id,
      tipo: 'nova_avaliacao',
      titulo: 'Você recebeu uma nova avaliação',
      mensagem: comentario?.slice(0, 140),
      referenciaId: result.rows[0].id,
    });

    return res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === '23505') {
      // unique_violation (sale_id, autor_id)
      return res.status(400).json({ error: 'Você já avaliou essa venda' });
    }
    console.error('Erro ao criar avaliação:', error);
    return res.status(400).json({ error: 'Erro ao criar avaliação' });
  }
};

export const listReviewsForUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const result = await database.query(
      `SELECT r.*, u.nome AS autor_nome
       FROM reviews r
       JOIN users u ON u.id = r.autor_id
       WHERE r.avaliado_id = $1
       ORDER BY r.criado_em DESC`,
      [userId]
    );

    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar avaliações:', error);
    return res.status(500).json({ error: 'Erro ao listar avaliações' });
  }
};
