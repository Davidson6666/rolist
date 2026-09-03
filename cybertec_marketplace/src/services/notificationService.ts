import database from '../config/database';

export type NotificationType =
  | 'anuncio_aprovado'
  | 'anuncio_rejeitado'
  | 'nova_mensagem'
  | 'destaque_ativado'
  | 'destaque_expirando'
  | 'nova_avaliacao'
  | 'sistema';

interface NotifyParams {
  usuarioId: string;
  tipo: NotificationType;
  titulo: string;
  mensagem?: string;
  referenciaId?: string;
}

/**
 * Cria uma notificação interna pro usuário. Chamado "fire and forget"
 * pelos outros controllers — nunca deve derrubar a rota principal se
 * falhar, então engole o erro e só loga.
 */
export const notify = async ({ usuarioId, tipo, titulo, mensagem, referenciaId }: NotifyParams) => {
  try {
    await database.query(
      'INSERT INTO notifications (usuario_id, tipo, titulo, mensagem, referencia_id) VALUES ($1, $2, $3, $4, $5)',
      [usuarioId, tipo, titulo, mensagem || null, referenciaId || null]
    );
  } catch (error) {
    console.error('Erro ao criar notificação:', error);
  }
};
