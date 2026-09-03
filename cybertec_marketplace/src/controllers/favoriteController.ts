import { Request, Response } from 'express';
import database from '../config/database';

export const addFavorite = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { listingId } = req.params;

    const listing = await database.query('SELECT id FROM listings WHERE id = $1', [listingId]);
    if (listing.rows.length === 0) {
      return res.status(404).json({ error: 'Anúncio não encontrado' });
    }

    await database.query(
      'INSERT INTO favorites (usuario_id, listing_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [userId, listingId]
    );

    return res.status(201).json({ favoritado: true });
  } catch (error) {
    console.error('Erro ao favoritar anúncio:', error);
    return res.status(400).json({ error: 'Erro ao favoritar anúncio' });
  }
};

export const removeFavorite = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { listingId } = req.params;

    await database.query('DELETE FROM favorites WHERE usuario_id = $1 AND listing_id = $2', [
      userId,
      listingId,
    ]);

    return res.json({ favoritado: false });
  } catch (error) {
    console.error('Erro ao desfavoritar anúncio:', error);
    return res.status(400).json({ error: 'Erro ao desfavoritar anúncio' });
  }
};

export const listFavorites = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const result = await database.query(
      `SELECT l.* FROM favorites f
       JOIN listings l ON l.id = f.listing_id
       WHERE f.usuario_id = $1
       ORDER BY f.criado_em DESC`,
      [userId]
    );

    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar favoritos:', error);
    return res.status(500).json({ error: 'Erro ao listar favoritos' });
  }
};
