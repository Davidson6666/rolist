import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';
import { env } from '../config/env';

const analysisSchema = z.object({
  marca: z.string(),
  modelo: z.string(),
  especificacoes: z.string(),
  condicao: z.enum(['novo', 'seminovo', 'usado', 'para_pecas']),
});

export type AnalysisResult = z.infer<typeof analysisSchema>;

export const answerHelpQuestion = async (question: string): Promise<string> => {
  const prompt = `Você é a assistente do Rolist Marketplace. Responda em português do Brasil, com clareza e objetividade, dúvidas sobre anúncios, compras, favoritos, planos e uso da conta. Se a pergunta pedir suporte específico, dados pessoais, pagamento ou algo que você não possa confirmar, diga que o usuário deve contatar o suporte humano. Não invente políticas ou informações.

Dúvida do usuário: ${question}`;

  const models = ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-flash-lite-latest'];
  let lastError = 'Gemini indisponível';

  for (const model of models) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GOOGLE_GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );

    const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>; error?: { message?: string } };
    if (response.ok) {
      const answer = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (answer) return answer;
      lastError = 'Gemini retornou uma resposta vazia';
    } else {
      lastError = data.error?.message || lastError;
    }
  }

  throw new Error(lastError);
};

export const analyzeProductPhoto = async (imageUrl: string): Promise<AnalysisResult> => {
  const genAI = new GoogleGenerativeAI(env.GOOGLE_GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

  const prompt = `Analise esta foto de hardware. Retorne APENAS um JSON válido (sem markdown, sem explicações) com a seguinte estrutura:
{
  "marca": "string com a marca do produto",
  "modelo": "string com o modelo do produto",
  "especificacoes": "string com as principais especificações técnicas",
  "condicao": "novo|seminovo|usado|para_pecas"
}

A resposta deve conter APENAS o JSON, nada mais.`;

  try {
    const response = await model.generateContent([
      {
        inlineData: {
          data: Buffer.from(imageUrl, 'base64').toString('base64'),
          mimeType: 'image/jpeg',
        },
      },
      prompt,
    ]);

    const text = response.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error('Não foi possível extrair JSON da resposta');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const validated = analysisSchema.parse(parsed);

    return validated;
  } catch (error) {
    console.error('Erro ao analisar foto com Gemini:', error);
    throw new Error('Não consegui analisar a foto do produto');
  }
};
