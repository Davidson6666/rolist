import { Request, Response } from 'express';
import database from '../config/database';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateToken } from '../utils/jwt';
import { User } from '../models/types';
import { createHash, randomBytes } from 'crypto';
import { isValidCPF, isValidEmail, isValidPhone, sanitizeInput } from '../utils/errors';
import { env } from '../config/env';
import { sendVerificationEmail } from '../services/emailService';
import { sendWhatsApp } from '../services/whatsAppService';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, cpf, nome, telefone, cidade, senha } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedCpf = String(cpf || '').replace(/\D/g, '');
    const normalizedName = sanitizeInput(String(nome || ''));
    const normalizedPhone = String(telefone || '').replace(/\D/g, '');
    const normalizedCity = sanitizeInput(String(cidade || ''));

    if (!isValidEmail(normalizedEmail) || !isValidCPF(normalizedCpf) || normalizedName.length < 3 || normalizedName.length > 120 || !isValidPhone(normalizedPhone) || normalizedCity.length < 2 || normalizedCity.length > 120 || typeof senha !== 'string' || senha.length < 8 || senha.length > 128) {
      return res.status(400).json({ error: 'Dados de cadastro inválidos.' });
    }

    // Compatibilidade com bancos criados antes do campo de cidade existir.
    await database.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS cidade VARCHAR(120)');

    // Valida se email já existe
    const emailExists = await database.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (emailExists.rows.length > 0) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    // Valida se CPF já existe
    const cpfExists = await database.query('SELECT id FROM users WHERE cpf = $1', [normalizedCpf]);
    if (cpfExists.rows.length > 0) {
      return res.status(400).json({ error: 'CPF já cadastrado' });
    }

    // Hash da senha
    const senhaHash = await hashPassword(senha);

    // Insere novo usuário
    const result = await database.query(
      `INSERT INTO users (email, cpf, nome, telefone, cidade, senha_hash, tipo_vendedor, reputacao_media, total_vendas, banido, admin, email_verificado)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id, email, nome`,
       [normalizedEmail, normalizedCpf, normalizedName, normalizedPhone, normalizedCity, senhaHash, 'comum', 0, 0, false, false, !env.EMAIL_VERIFICATION_REQUIRED]
    );

    const user = result.rows[0];

    void sendWhatsApp(
      normalizedPhone,
      `Olá, ${user.nome}! Seu cadastro no Rolist foi realizado com sucesso. Bem-vindo(a)!`
    );

    if (env.EMAIL_VERIFICATION_REQUIRED) {
      const rawToken = randomBytes(32).toString('hex');
      const tokenHash = createHash('sha256').update(rawToken).digest('hex');
      await database.query(
        `INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, NOW() + INTERVAL '24 hours')`,
        [user.id, tokenHash]
      );
      try {
        await sendVerificationEmail(user.email, user.nome, rawToken);
      } catch {
        await database.query('DELETE FROM email_verification_tokens WHERE user_id = $1', [user.id]);
        await database.query('DELETE FROM users WHERE id = $1', [user.id]);
        return res.status(503).json({ error: 'Não foi possível enviar o e-mail de confirmação. Tente novamente.' });
      }
    }

    return res.status(201).json({ id: user.id, email: user.email, nome: user.nome, verification_required: env.EMAIL_VERIFICATION_REQUIRED });
  } catch (error) {
    console.error('Erro no registro:', error);
    return res.status(400).json({ error: 'Erro ao registrar usuário' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const senha = String(req.body.senha || '');
    if (!isValidEmail(email) || !senha || senha.length > 128) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    // Busca usuário
    const result = await database.query('SELECT * FROM users WHERE email = $1', [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    const user: any = result.rows[0];

    if (user.banido) {
      return res.status(403).json({ error: 'Esta conta está bloqueada.' });
    }

    if (env.EMAIL_VERIFICATION_REQUIRED && !user.email_verificado) {
      return res.status(403).json({ error: 'Confirme seu e-mail antes de entrar.' });
    }

    // Compara senha
    const senhaValida = await comparePassword(senha, user.senha_hash);

    if (!senhaValida) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    // Gera token
    const token = generateToken(user.id);
    void sendWhatsApp(
      user.telefone || '',
      `Olá, ${user.nome}! Seu login no Rolist foi realizado com sucesso.`
    );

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

export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const result = await database.query('SELECT id, nome, email, admin FROM users WHERE id = $1 AND banido = FALSE', [req.user!.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Usuário não encontrado.' });
    return res.json({ user: result.rows[0] });
  } catch {
    return res.status(500).json({ error: 'Não foi possível carregar a conta.' });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const token = String(req.query.token || '');
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({ error: 'Link de verificação inválido.' });
    }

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
