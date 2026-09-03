import { Request, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || '');
const AI_REQUEST_TIMEOUT_MS = 40_000;

const withAiTimeout = <T>(promise: Promise<T>): Promise<T> => new Promise((resolve, reject) => {
  const timeout = setTimeout(() => reject(new Error('AI_REQUEST_TIMEOUT')), AI_REQUEST_TIMEOUT_MS);
  promise.then(resolve, reject).finally(() => clearTimeout(timeout));
});

interface AnalysisResult {
  categoria: string;
  campos: Record<string, string | number | boolean>;
  confianca: number;
}

interface CategoryFieldInput {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea' | 'checkbox';
  options?: string[];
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

const parseJsonResponse = (text: string): unknown => {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Resposta inválida da IA');
  return JSON.parse(jsonMatch[0]);
};

const asSuggestion = (value: unknown): ConfidenceSuggestion => {
  if (!value || typeof value !== 'object') return { valor: null, confianca: 0 };
  const item = value as { valor?: unknown; confianca?: unknown };
  const valor = item.valor;
  const confianca = typeof item.confianca === 'number' ? item.confianca : 0;
  const validValue = typeof valor === 'string' || typeof valor === 'number' || typeof valor === 'boolean';
  return { valor: validValue ? valor : null, confianca: Math.max(0, Math.min(1, confianca)) };
};

// Mapeamento de nomes de categorias que o usuário usa vs API
const CATEGORIA_MAPA: Record<string, string> = {
  'notebooks': 'Notebooks',
  'notebook': 'Notebooks',
  'placas de vídeo': 'Placas de vídeo',
  'placa de vídeo': 'Placas de vídeo',
  'gpu': 'Placas de vídeo',
  'monitores': 'Monitores',
  'monitor': 'Monitores',
  'memória': 'Memória RAM',
  'memoria': 'Memória RAM',
  'ram': 'Memória RAM',
  'processadores': 'Processadores',
  'processador': 'Processadores',
  'cpu': 'Processadores',
  'cabos': 'Cabos',
  'cabo': 'Cabos',
  'teclados': 'Teclados',
  'teclado': 'Teclados',
  'mouses': 'Mouses',
  'mouse': 'Mouses',
  'headsets': 'Headsets',
  'headset': 'Headsets',
  'fone': 'Headsets',
  'coolers': 'Coolers',
  'cooler': 'Coolers',
  'ventoinha': 'Ventoinhas',
  'fan': 'Ventoinhas',
  'gabinetes': 'Gabinetes',
  'gabinete': 'Gabinetes',
  'case': 'Gabinetes',
  'fontes': 'Fontes',
  'fonte': 'Fontes',
  'placa-mãe': 'Placas-mãe',
  'placas-mãe': 'Placas-mãe',
  'placa mae': 'Placas-mãe',
  'placas mae': 'Placas-mãe',
  'ssd': 'SSDs e HDDs',
  'hdd': 'SSDs e HDDs',
  'armazenamento': 'SSDs e HDDs',
  'computador': 'PCs completos',
  'pc gamer': 'PCs completos',
  'pc completo': 'PCs completos',
  'webcam': 'Webcams',
  'roteador': 'Redes e conectividade',
  'redes e conectividade': 'Redes e conectividade',
  'rede': 'Redes e conectividade',
  'switch': 'Redes e conectividade',
  'impressora': 'Impressoras',
  'scanner': 'Impressoras',
  'acessórios': 'Acessórios',
  'acessorios': 'Acessórios',
};

function normalizarCategoria(texto: string): string {
  const palavraChave = texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  for (const [key, value] of Object.entries(CATEGORIA_MAPA)) {
    const chaveNormalizada = key
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    if (palavraChave.includes(chaveNormalizada)) {
      return value;
    }
  }
  return 'Acessórios'; // Fallback
}

export const analisarTitulo = async (req: Request, res: Response) => {
  try {
    const { titulo } = req.body;

    if (!titulo || typeof titulo !== 'string' || titulo.trim().length === 0) {
      return res.status(400).json({ erro: 'Título inválido' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Analise este título de produto de eletrônicos e extraia informações estruturadas.

Título do produto: "${titulo}"

Retorne um JSON com exatamente esta estrutura (sem markdown, apenas JSON válido):
{
  "categoria": "categoria_detectada",
  "campos": {
    "campo1": "valor1",
    "campo2": valor_numerico,
    "campo3": true/false
  },
  "confianca": 0.85
}

Categorias válidas: Notebooks, Placas de vídeo, Monitores, Memória RAM, Processadores, Cabos, Teclados, Mouses, Headsets, Coolers, Ventoinhas, Gabinetes, Fontes, Placas-mãe, SSDs e HDDs, PCs completos, Webcams, Redes e conectividade, Impressoras, Acessórios

Regras:
1. Detecte a categoria baseado no título
2. Extraia campos específicos relevantes para essa categoria
3. Use nomes de campos em snake_case (ex: "tempo_resposta", "frequencia")
4. Confiança deve ser um número 0-1 indicando certeza da classificação
5. Retorne APENAS JSON válido, nada mais`;

    const result = await withAiTimeout(model.generateContent(prompt));
    const response = result.response;
    const text = response.text();

    // Tenta fazer parsing do JSON - remove markdown se necessário
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ erro: 'Resposta inválida da IA' });
    }

    const analise: AnalysisResult = JSON.parse(jsonMatch[0]);

    // Valida e normaliza a categoria
    analise.categoria = normalizarCategoria(analise.categoria);

    return res.json(analise);
  } catch (err) {
    console.error('Erro ao analisar título:', err);
    if (err instanceof Error && err.message === 'AI_REQUEST_TIMEOUT') {
      return res.status(504).json({ erro: 'A análise demorou mais do que o esperado. Tente novamente.' });
    }
    return res.status(500).json({ erro: 'Erro ao analisar título com IA' });
  }
};

export const analisarImagem = async (req: Request, res: Response) => {
  try {
    const { imagemUrl, imagens, camposPorCategoria } = req.body;
    const imageUrls = Array.isArray(imagens) ? imagens : imagemUrl ? [imagemUrl] : [];

    if (!imageUrls.length || imageUrls.some((image) => typeof image !== 'string')) {
      return res.status(400).json({ erro: 'URL da imagem inválida' });
    }

    if (!camposPorCategoria || typeof camposPorCategoria !== 'object') {
      return res.status(400).json({ erro: 'Campos das categorias são obrigatórios' });
    }

    const categories = Object.entries(camposPorCategoria as Record<string, unknown>)
      .filter((entry): entry is [string, CategoryFieldInput[]] => Array.isArray(entry[1]))
      .reduce<Record<string, CategoryFieldInput[]>>((acc, [category, fields]) => {
        acc[category] = fields
          .filter((field): field is CategoryFieldInput => Boolean(field) && typeof field.id === 'string' && typeof field.label === 'string')
          .map(({ id, label, type, options }) => ({ id, label, type, options }));
        return acc;
      }, {});

    if (!Object.keys(categories).length) {
      return res.status(400).json({ erro: 'Nenhuma categoria válida foi informada' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const categoryInstructions = Object.entries(categories)
      .map(([category, fields]) => `${category}: ${fields.map((field) => `${field.id} (${field.label}${field.options?.length ? `; opções: ${field.options.join(', ')}` : ''})`).join('; ')}`)
      .join('\n');

    const prompt = `Analise as fotos de um único produto de tecnologia. Use somente informações que estejam claramente visíveis nas fotos ou no texto impresso no produto/embalagem.

Categorias e campos permitidos:
${categoryInstructions}

Retorne APENAS um JSON válido, sem markdown, nesta estrutura exata:
{
  "titulo": { "valor": "string ou null", "confianca": 0.0 },
  "categoria": { "valor": "uma categoria permitida ou null", "confianca": 0.0 },
  "marca": { "valor": "string ou null", "confianca": 0.0 },
  "especificacoes": {
    "id_de_um_campo_da_categoria": { "valor": "string, número, booleano ou null", "confianca": 0.0 }
  },
  "confianca": 0.0
}

Regras:
1. Não invente preço, condição de uso, localização, medidas, capacidade ou qualquer dado não visível.
2. Se não houver certeza razoável, use valor null e confiança abaixo de 0.75.
3. Para especificações, use SOMENTE ids de campos da categoria escolhida.
4. Para campos select, escolha exatamente uma das opções apresentadas; se não houver opção exata, deixe null.
5. Nunca preencha algo por suposição de marca, aparência, ou categoria.`;

    const imageParts = imageUrls.slice(0, 6).map((url) => ({
      inlineData: {
        data: url.split(',')[1] || url,
        mimeType: url.match(/^data:(image\/[\w+.-]+);/)?.[1] || 'image/jpeg',
      },
    }));

    const result = await withAiTimeout(model.generateContent([prompt, ...imageParts]));
    const response = result.response;
    const parsed = parseJsonResponse(response.text()) as Partial<PhotoAnalysisResponse>;
    const categoria = asSuggestion(parsed.categoria);
    const categoriaNome = typeof categoria.valor === 'string' && categories[categoria.valor] ? categoria.valor : null;
    const allowedFieldIds = new Set(categoriaNome ? categories[categoriaNome].map((field) => field.id) : []);
    const especificacoes = Object.fromEntries(
      Object.entries(parsed.especificacoes || {})
        .filter(([fieldId]) => allowedFieldIds.has(fieldId))
        .map(([fieldId, suggestion]) => [fieldId, asSuggestion(suggestion)]),
    );

    return res.json({
      titulo: asSuggestion(parsed.titulo),
      categoria: categoriaNome ? categoria : { valor: null, confianca: 0 },
      marca: asSuggestion(parsed.marca),
      especificacoes,
    });
  } catch (err) {
    console.error('Erro ao analisar imagem:', err);
    if (err instanceof Error && err.message === 'AI_REQUEST_TIMEOUT') {
      return res.status(504).json({ erro: 'A análise demorou mais do que o esperado. Tente novamente.' });
    }
    return res.status(500).json({ erro: 'Erro ao analisar imagem com IA' });
  }
};
