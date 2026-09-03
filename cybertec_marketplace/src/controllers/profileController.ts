import { Request, Response } from 'express';
import database from '../config/database';
import { comparePassword, hashPassword } from '../utils/hash';

const ensureCityColumn = () => database.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS cidade VARCHAR(120)');

export const getMyProfile = async (req: Request, res: Response) => {
  try {
    await ensureCityColumn();
    const result = await database.query(
      'SELECT id, nome, email, telefone, cidade, avatar_url, admin FROM users WHERE id = $1',
      [req.user!.id]
    );
    return res.json(result.rows[0]);
  } catch {
    return res.status(500).json({ error: 'Não foi possível carregar seu perfil.' });
  }
};

export const updateMyProfile = async (req: Request, res: Response) => {
  try {
    const { nome, telefone, cidade, senha_atual, nova_senha } = req.body;
    if (!nome?.trim() || nome.trim().length < 3) return res.status(400).json({ error: 'Informe um nome válido.' });
    await ensureCityColumn();

    const userResult = await database.query('SELECT senha_hash FROM users WHERE id = $1', [req.user!.id]);
    if (!userResult.rows.length) return res.status(404).json({ error: 'Usuário não encontrado.' });
    let senhaHash: string | undefined;
    if (nova_senha) {
      if (!senha_atual || !(await comparePassword(senha_atual, userResult.rows[0].senha_hash))) {
        return res.status(400).json({ error: 'A senha atual está incorreta.' });
      }
      if (String(nova_senha).length < 8) return res.status(400).json({ error: 'A nova senha deve ter ao menos 8 caracteres.' });
      senhaHash = await hashPassword(nova_senha);
    }

    const result = await database.query(
      `UPDATE users SET nome = $1, telefone = $2, cidade = $3, senha_hash = COALESCE($4, senha_hash)
       WHERE id = $5 RETURNING id, nome, email, telefone, cidade, avatar_url, admin`,
      [nome.trim(), String(telefone || '').trim() || null, String(cidade || '').trim() || null, senhaHash || null, req.user!.id]
    );
    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    return res.status(500).json({ error: 'Não foi possível atualizar seu perfil.' });
  }
};
