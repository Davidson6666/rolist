import { Request, Response } from 'express';
import database from '../config/database';
import { randomUUID } from 'crypto';
import { notify } from '../services/notificationService';

export const markAsSold = async (req: Request, res: Response) => {
  try {
    const { listing_id, comprador_email, valor_venda } = req.body;
    const vendedor_id = req.user?.id;
    const valorVenda = Number(valor_venda);
    const compradorEmail = String(comprador_email || '').trim().toLowerCase();

    if (!listing_id || !compradorEmail || !Number.isFinite(valorVenda) || valorVenda <= 0) {
      return res.status(400).json({ error: 'Informe o anúncio, o e-mail do comprador e um valor de venda válido.' });
    }

    // Valida se listing pertence ao vendedor e está ativo
    const listingResult = await database.query(
      'SELECT id, titulo FROM listings WHERE id = $1 AND vendedor_id = $2 AND status = $3',
      [listing_id, vendedor_id, 'ativo']
    );

    if (listingResult.rows.length === 0) {
      return res.status(400).json({ error: 'Anúncio não encontrado, não autorizado ou não está ativo.' });
    }

    // O comprador pode ainda não ter conta. Quando ele existe, recebe o item
    // automaticamente em seu histórico de compras.
    const compradorResult = await database.query(
      'SELECT id FROM users WHERE LOWER(email) = $1',
      [compradorEmail]
    );
    const comprador_id = compradorResult.rows[0]?.id || null;

    // Calcula comissão (5%)
    const comissao = Number((valorVenda * 0.05).toFixed(2));
    const valor_liquido = Number((valorVenda - comissao).toFixed(2));

    // Insere em sales
    const saleId = randomUUID();
    await database.query(
      `INSERT INTO sales (id, listing_id, vendedor_id, comprador_id, comprador_email, valor_venda, comissao, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [saleId, listing_id, vendedor_id, comprador_id, compradorEmail, valorVenda, comissao, 'concluida']
    );

    // Atualiza listing como vendido
    await database.query(
      'UPDATE listings SET status = $1, atualizado_em = NOW() WHERE id = $2',
      ['vendido', listing_id]
    );
    await database.query('UPDATE users SET total_vendas = COALESCE(total_vendas, 0) + 1 WHERE id = $1', [vendedor_id]);

    if (comprador_id) {
      void notify({
        usuarioId: comprador_id,
        tipo: 'sistema',
        titulo: 'Compra registrada',
        mensagem: `A compra de “${listingResult.rows[0].titulo}” foi registrada pelo vendedor.`,
        referenciaId: saleId,
      });
    }

    return res.status(201).json({
      success: true,
      sale_id: saleId,
      comissao,
      valor_liquido,
    });
  } catch (error) {
    console.error('Erro ao marcar como vendido:', error);
    return res.status(400).json({ error: 'Não foi possível registrar a venda.' });
  }
};

export const listMySales = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const result = await database.query(
      `SELECT s.id, s.listing_id, s.vendedor_id, s.comprador_id, s.comprador_email,
              s.valor_venda, s.comissao, s.valor_liquido, s.status, s.data_venda,
              l.titulo AS anuncio_titulo,
              (SELECT url_imagem FROM listing_images WHERE listing_id = l.id ORDER BY ordem ASC LIMIT 1) AS foto_principal,
              vendedor.nome AS vendedor_nome, comprador.nome AS comprador_nome,
              CASE WHEN s.vendedor_id = $1 THEN 'vendedor' ELSE 'comprador' END AS meu_papel
       FROM sales s
       JOIN listings l ON l.id = s.listing_id
       JOIN users vendedor ON vendedor.id = s.vendedor_id
       LEFT JOIN users comprador ON comprador.id = s.comprador_id
       WHERE s.vendedor_id = $1 OR s.comprador_id = $1
       ORDER BY s.data_venda DESC`,
      [userId]
    );
    return res.json({ data: result.rows });
  } catch (error) {
    console.error('Erro ao buscar histórico de vendas:', error);
    return res.status(400).json({ error: 'Não foi possível carregar o histórico.' });
  }
};
