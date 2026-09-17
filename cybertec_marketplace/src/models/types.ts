export interface User {
  id: string;
  email: string;
  cpf: string;
  nome: string;
  telefone: string;
  tipo_vendedor: string;
  reputacao_media: number;
  total_vendas: number;
  banido: boolean;
  admin?: boolean;
  criado_em?: Date;
}

export interface Listing {
  id: string;
  vendedor_id: string;
  categoria_id: number;
  brand_id: number;
  titulo: string;
  descricao?: string;
  preco: number;
  preco_anterior?: number;
  status: string;
  destacado: boolean;
  condicao?: string;
  localizacao?: string;
  criado_em?: Date;
}

export interface Plan {
  id: number;
  nome: string;
  preco_reais: number;
  duracao_dias: number;
  ativo?: boolean;
  ordem?: number;
}

export interface Sale {
  id: string;
  listing_id: string;
  vendedor_id: string;
  comprador_id: string;
  valor_venda: number;
  comissao: number;
  valor_liquido?: number;
  status?: string;
  data_venda?: Date;
}

export interface Subscription {
  id?: string;
  vendedor_id: string;
  listing_id: string;
  plan_id: number;
  status: string;
  data_expiracao: Date;
  criado_em?: Date;
}

export interface Earning {
  id?: string;
  tipo: string;
  usuario_id: string;
  valor: number;
  reference_id?: string;
  criado_em?: Date;
}

export interface Conversation {
  id: string;
  listing_id?: string;
  comprador_id: string;
  vendedor_id: string;
  ultima_mensagem_em?: Date;
  criado_em?: Date;
}

export interface Message {
  id: string;
  conversation_id: string;
  remetente_id: string;
  conteudo: string;
  anexo_url?: string;
  lida: boolean;
  criado_em?: Date;
}

export interface Favorite {
  id?: number;
  usuario_id: string;
  listing_id: string;
  criado_em?: Date;
}

export interface Review {
  id: string;
  sale_id?: string;
  avaliado_id: string;
  autor_id: string;
  nota: number;
  comentario?: string;
  criado_em?: Date;
}

export interface Report {
  id: string;
  reportado_por: string;
  alvo_tipo: 'anuncio' | 'usuario' | 'mensagem';
  listing_id?: string;
  usuario_reportado_id?: string;
  message_id?: string;
  motivo: string;
  descricao?: string;
  status: 'pendente' | 'em_analise' | 'resolvido' | 'arquivado';
  criado_em?: Date;
}

export interface Notification {
  id: string;
  usuario_id: string;
  tipo: string;
  titulo: string;
  mensagem?: string;
  referencia_id?: string;
  lida: boolean;
  criado_em?: Date;
}
