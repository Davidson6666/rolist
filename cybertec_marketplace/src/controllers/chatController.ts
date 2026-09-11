import { Request, Response } from 'express';
import database from '../config/database';
import { notify } from '../services/notificationService';
import { sendNewMessageEmail } from '../services/emailService';
import { sendWhatsAppToUser } from '../services/whatsAppService';

/**
 * Inicia (ou retoma) uma conversa. Se já existir uma conversa pro mesmo
 * par (comprador, vendedor, anúncio), reaproveita ela em vez de criar
 * duplicada — a constraint UNIQUE do banco garante isso, então aqui só
 * fazemos um SELECT antes pra não bater no erro de unique_violation.
 */
export const startConversation = async (req: Request, res: Response) => {
  try {
    const compradorId = req.user?.id;
    const { listing_id, vendedor_id, mensagem } = req.body;

    if (!vendedor_id || !mensagem?.trim()) {
      return res.status(400).json({ error: 'vendedor_id e mensagem são obrigatórios' });
    }

    if (vendedor_id === compradorId) {
      return res.status(400).json({ error: 'Você não pode iniciar uma conversa consigo mesmo' });
    }

    const vendedorExiste = await database.query('SELECT id FROM users WHERE id = $1', [vendedor_id]);
    if (vendedorExiste.rows.length === 0) {
      return res.status(404).json({ error: 'Vendedor não encontrado' });
    }

    let conversation;
    const existente = await database.query(
      `SELECT * FROM conversations
       WHERE comprador_id = $1 AND vendedor_id = $2
         AND listing_id IS NOT DISTINCT FROM $3`,
      [compradorId, vendedor_id, listing_id || null]
    );

    if (existente.rows.length > 0) {
      conversation = existente.rows[0];
    } else {
      const criada = await database.query(
        `INSERT INTO conversations (listing_id, comprador_id, vendedor_id)
         VALUES ($1, $2, $3) RETURNING *`,
        [listing_id || null, compradorId, vendedor_id]
      );
      conversation = criada.rows[0];
    }

    const msg = await database.query(
      `INSERT INTO messages (conversation_id, remetente_id, conteudo)
       VALUES ($1, $2, $3) RETURNING *`,
      [conversation.id, compradorId, mensagem.trim()]
    );

    notify({
      usuarioId: vendedor_id,
      tipo: 'nova_mensagem',
      titulo: 'Nova mensagem',
      mensagem: mensagem.trim().slice(0, 140),
      referenciaId: conversation.id,
    });
    void sendNewMessageEmail(vendedor_id, mensagem.trim());
    void sendWhatsAppToUser(vendedor_id, 'Você recebeu uma nova mensagem no Rolist. Entre na sua conta para responder.');

    return res.status(201).json({ conversation, message: msg.rows[0] });
  } catch (error) {
    console.error('Erro ao iniciar conversa:', error);
    return res.status(400).json({ error: 'Erro ao iniciar conversa' });
  }
};

/**
 * Lista as conversas do usuário logado (como comprador ou vendedor),
 * já trazendo a última mensagem e a contagem de não lidas de cada uma
 * — o suficiente pra montar a caixa de entrada sem N+1 requests.
 */
export const listConversations = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    const result = await database.query(
      `SELECT
         c.*,
         (SELECT conteudo FROM messages WHERE conversation_id = c.id ORDER BY criado_em DESC LIMIT 1) AS ultima_mensagem,
         (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND lida = FALSE AND remetente_id <> $1) AS nao_lidas,
         CASE WHEN c.comprador_id = $1 THEN 'comprador' ELSE 'vendedor' END AS meu_papel,
         CASE WHEN c.comprador_id = $1 THEN vendedor.nome ELSE comprador.nome END AS contato_nome,
         ol.titulo AS anuncio_titulo
       FROM conversations c
       LEFT JOIN listings ol ON ol.id = c.listing_id
       INNER JOIN users comprador ON comprador.id = c.comprador_id
       INNER JOIN users vendedor ON vendedor.id = c.vendedor_id
       WHERE c.comprador_id = $1 OR c.vendedor_id = $1
       ORDER BY c.ultima_mensagem_em DESC`,
      [userId]
    );

    return res.json(result.rows);
  } catch (error) {
    console.error('Erro ao listar conversas:', error);
    return res.status(500).json({ error: 'Erro ao listar conversas' });
  }
};

async function garantirParticipante(conversationId: string, userId?: string) {
  const result = await database.query(
    'SELECT * FROM conversations WHERE id = $1 AND (comprador_id = $2 OR vendedor_id = $2)',
    [conversationId, userId]
  );
  return result.rows[0] || null;
}

export const getMessages = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { conversationId } = req.params;

    const conversation = await garantirParticipante(conversationId, userId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversa não encontrada' });
    }

    const messages = await database.query(
      'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY criado_em ASC',
      [conversationId]
    );

    // marca como lidas as mensagens que não foram enviadas por mim
    await database.query(
      `UPDATE messages SET lida = TRUE, lida_em = NOW()
       WHERE conversation_id = $1 AND remetente_id <> $2 AND lida = FALSE`,
      [conversationId, userId]
    );

    return res.json({ conversation, messages: messages.rows });
  } catch (error) {
    console.error('Erro ao buscar mensagens:', error);
    return res.status(500).json({ error: 'Erro ao buscar mensagens' });
  }
};

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { conversationId } = req.params;
    const { conteudo, anexo_url } = req.body;

    if (!conteudo?.trim() && !anexo_url) {
      return res.status(400).json({ error: 'Mensagem vazia' });
    }

    const conversation = await garantirParticipante(conversationId, userId);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversa não encontrada' });
    }

    const result = await database.query(
      `INSERT INTO messages (conversation_id, remetente_id, conteudo, anexo_url)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [conversationId, userId, conteudo?.trim() || '', anexo_url || null]
    );

    const destinatarioId =
      conversation.comprador_id === userId ? conversation.vendedor_id : conversation.comprador_id;

    notify({
      usuarioId: destinatarioId,
      tipo: 'nova_mensagem',
      titulo: 'Nova mensagem',
      mensagem: (conteudo || 'Enviou um anexo').slice(0, 140),
      referenciaId: conversationId,
    });
    void sendNewMessageEmail(destinatarioId, conteudo || 'Enviou um anexo');
    void sendWhatsAppToUser(destinatarioId, 'Você recebeu uma nova mensagem no Rolist. Entre na sua conta para responder.');

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao enviar mensagem:', error);
    return res.status(400).json({ error: 'Erro ao enviar mensagem' });
  }
};
