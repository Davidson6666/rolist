import { api } from './api';
import { CATEGORY_FIELDS } from '../types/categories';

export interface AISuggestion {
  categoria: string;
  campos: Record<string, string | number | boolean>;
  confianca: number;
}

interface ConfidenceSuggestion {
  valor: string | number | boolean | null;
  confianca: number;
}

interface PhotoAnalysisResponse {
  titulo: ConfidenceSuggestion;
  categoria: ConfidenceSuggestion;
  marca: ConfidenceSuggestion;
  especificacoes: Record<string, ConfidenceSuggestion>;
}

/**
 * Analisa o título do produto usando IA para sugerir categoria e campos
 */
export async function analisarTituloComIA(titulo: string): Promise<AISuggestion | null> {
  try {
    const response = await api.post<AISuggestion>('/ai/analisar-titulo', { titulo });
    return response;
  } catch (err) {
    console.error('Erro ao analisar título com IA:', err);
    return null;
  }
}

/**
 * Analisa uma imagem do produto usando IA para extrair informações
 */
export async function analisarImagemComIA(
  imagemUrl: string,
  titulo?: string
): Promise<AISuggestion | null> {
  try {
    const response = await api.post<PhotoAnalysisResponse>('/ai/analisar-imagem', {
      imagens: [imagemUrl],
      camposPorCategoria: CATEGORY_FIELDS,
    });
    const categoria = typeof response.categoria.valor === 'string'
      ? response.categoria.valor
      : 'Acessórios';
    const campos = Object.fromEntries(
      Object.entries(response.especificacoes)
        .filter(([, suggestion]) => suggestion.confianca >= 0.75 && suggestion.valor !== null)
        .map(([fieldId, suggestion]) => [fieldId, suggestion.valor as string | number | boolean]),
    );

    return { categoria, campos, confianca: response.categoria.confianca };
  } catch (err) {
    console.error('Erro ao analisar imagem com IA:', err);
    return null;
  }
}

/**
 * Combina análise de título e imagem para melhor precisão
 */
export async function analisarProdutoComIA(
  titulo: string,
  imagensUrls: string[]
): Promise<AISuggestion | null> {
  try {
    // Primeiro tenta analisar o título
    let resultado = await analisarTituloComIA(titulo);

    // Se tem imagens e conseguiu resultado do título, tenta melhorar com análise de imagem
    if (imagensUrls.length > 0 && resultado) {
      const resultadoImagem = await analisarImagemComIA(imagensUrls[0], titulo);
      if (resultadoImagem && resultadoImagem.confianca > resultado.confianca) {
        resultado = resultadoImagem;
      }
    }

    return resultado;
  } catch (err) {
    console.error('Erro ao analisar produto com IA:', err);
    return null;
  }
}
