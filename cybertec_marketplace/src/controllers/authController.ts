import { Request, Response } from 'express';
import database from '../config/database';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateToken } from '../utils/jwt';
import { User } from '../models/types';
import { createHash } from 'crypto';

const ensureVerificationTable = async () => {
  await database.query(`CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash CHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
  )`);
};

export const register = async (req: Request, res: Response) => {
  try {
    const { email, cpf, nome, telefone, cidade, senha } = req.body;

    // Compatibilidade com bancos criados antes do campo de cidade existir.
    await database.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS cidade VARCHAR(120)');

    // Valida se email já existe
    const emailExists = await database.query('SELECT id FROM users WHERE email = $1', [email]);
    if (emailExists.rows.length > 0) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    // Valida se CPF já existe
    const cpfExists = await database.query('SELECT id FROM users WHERE cpf = $1', [cpf]);
    if (cpfExists.rows.length > 0) {
      return res.status(400).json({ error: 'CPF já cadastrado' });
    }

    // Hash da senha
    const senhaHash = await hashPassword(senha);

    // Insere novo usuário
    const result = await database.query(
      `INSERT INTO users (email, cpf, nome, telefone, cidade, senha_hash, tipo_vendedor, reputacao_media, total_vendas, banido, admin, email_verificado)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id, email, nome`,
      [email, cpf, nome, telefone, cidade || null, senhaHash, 'comum', 0, 0, false, false, true]
    );

    const user = result.rows[0];

    // Verificação por e-mail fica temporariamente desativada para testes.
    return res.status(201).json({ id: user.id, email: user.email, nome: user.nome, verification_required: false });
  } catch (error) {
    console.error('Erro no registro:', error);
    return res.status(400).json({ error: 'Erro ao registrar usuário' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, senha } = req.body;

    // Busca usuário
    const result = await database.query('SELECT * FROM users WHERE email = $1', [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    const user: any = result.rows[0];

    // Compara senha
    const senhaValida = await comparePassword(senha, user.senha_hash);

    if (!senhaValida) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    // Gera token
    const token = generateToken(user.id);

    return res.json({
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        admin: user.admin,
      },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ error: 'Erro ao fazer login' });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const token = String(req.query.token || '');
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({ error: 'Link de verificação inválido.' });
    }

    await ensureVerificationTable();
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const result = await database.query(
      `SELECT user_id FROM email_verification_tokens
       WHERE token_hash = $1 AND expires_at > NOW()`,
      [tokenHash]
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Este link expirou ou já foi utilizado.' });
    }

    const userId = result.rows[0].user_id;
    await database.query('UPDATE users SET email_verificado = TRUE WHERE id = $1', [userId]);
    await database.query('DELETE FROM email_verification_tokens WHERE user_id = $1', [userId]);
    return res.json({ message: 'E-mail confirmado com sucesso. Agora você pode entrar.' });
  } catch (error) {
    console.error('Erro ao confirmar e-mail:', error);
    return res.status(500).json({ error: 'Não foi possível confirmar o e-mail.' });
  }
};
