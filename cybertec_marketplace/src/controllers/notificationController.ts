import { Request, Response } from 'express';
import database from '../config/database';

export const listNotifications = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const result = await database.query(
      'SELECT * FROM notifications WHERE usuario_id = $1 ORDER BY criado_em DESC LIMIT 50',
      [userId]
    );

    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar notificações:', error);
    return res.status(500).json({ error: 'Erro ao listar notificações' });
  }
};

export const markNotificationRead = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    await database.query(
      'UPDATE notifications SET lida = TRUE WHERE id = $1 AND usuario_id = $2',
      [id, userId]
    );

    return res.json({ lida: true });
  } catch (error) {
    console.error('Erro ao marcar notificação como lida:', error);
    return res.status(400).json({ error: 'Erro ao marcar notificação como lida' });
  }
};

export const markAllNotificationsRead = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    await database.query('UPDATE notifications SET lida = TRUE WHERE usuario_id = $1 AND lida = FALSE', [
      userId,
    ]);

    return res.json({ lida: true });
  } catch (error) {
    console.error('Erro ao marcar notificações como lidas:', error);
    return res.status(400).json({ error: 'Erro ao marcar notificações como lidas' });
  }
};
