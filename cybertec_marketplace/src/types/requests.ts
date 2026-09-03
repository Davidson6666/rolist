import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: string;
  };
}

export interface RegisterRequest extends Request {
  body: {
    email: string;
    cpf: string;
    nome: string;
    telefone: string;
    senha: string;
  };
}

export interface LoginRequest extends Request {
  body: {
    email: string;
    senha: string;
  };
}

export interface CreateListingRequest extends AuthRequest {
  body: {
    titulo: string;
    descricao: string;
    preco: number;
    condicao: string;
    categoria_id: number;
    brand_id: number;
    localizacao: string;
  };
}

export interface UpdateListingRequest extends AuthRequest {
  params: {
    id: string;
  };
  body: {
    titulo?: string;
    descricao?: string;
    preco?: number;
    condicao?: string;
  };
}

export interface CreateCheckoutRequest extends AuthRequest {
  body: {
    plan_id: number;
    listing_id: string;
  };
}

export interface MarkAsSoldRequest extends AuthRequest {
  body: {
    listing_id: string;
    comprador_email: string;
    valor_venda: number;
  };
}

export interface AdminRequest extends AuthRequest {
  user: {
    id: string;
    admin?: boolean;
  };
}

export interface ApproveLisitingRequest extends AdminRequest {
  params: {
    listing_id: string;
  };
}

export interface RejectListingRequest extends AdminRequest {
  params: {
    listing_id: string;
  };
  body: {
    motivo: string;
  };
}

export interface AnalyzePhotoRequest extends AuthRequest {
  body: {
    imageUrl: string;
  };
}

// Query string params
export interface ListingsQueryParams {
  categoria_id?: string;
  brand_id?: string;
  preco_min?: string;
  preco_max?: string;
  condicao?: string;
  localizacao?: string;
  page?: string;
}

// ---------- Chat ----------

export interface StartConversationRequest extends AuthRequest {
  body: {
    listing_id?: string;
    vendedor_id: string;
    mensagem: string;
  };
}

export interface SendMessageRequest extends AuthRequest {
  params: {
    conversationId: string;
  };
  body: {
    conteudo: string;
    anexo_url?: string;
  };
}

// ---------- Favoritos ----------

export interface ToggleFavoriteRequest extends AuthRequest {
  params: {
    listingId: string;
  };
}

// ---------- Avaliações ----------

export interface CreateReviewRequest extends AuthRequest {
  body: {
    sale_id?: string;
    avaliado_id: string;
    nota: number;
    comentario?: string;
  };
}

// ---------- Denúncias ----------

export interface CreateReportRequest extends AuthRequest {
  body: {
    alvo_tipo: 'anuncio' | 'usuario' | 'mensagem';
    listing_id?: string;
    usuario_reportado_id?: string;
    message_id?: string;
    motivo: string;
    descricao?: string;
  };
}

export interface UpdateReportStatusRequest extends AdminRequest {
  params: {
    reportId: string;
  };
  body: {
    status: 'em_analise' | 'resolvido' | 'arquivado';
  };
}

// ---------- Admin: usuários ----------

export interface BanUserRequest extends AdminRequest {
  params: {
    userId: string;
  };
  body: {
    motivo?: string;
  };
}
