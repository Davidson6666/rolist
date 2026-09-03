export function formatPrice(value: number | string): string {
  const n = typeof value === 'string' ? parseFloat(value) : value;
  if (Number.isNaN(n)) return 'R$ --';
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export const CONDICAO_LABEL: Record<string, string> = {
  novo: 'Novo',
  seminovo: 'Seminovo',
  usado: 'Usado',
  para_pecas: 'Para peças',
};

export function formatCondicao(condicao?: string): string {
  if (!condicao) return '';
  return CONDICAO_LABEL[condicao] || condicao;
}

export function categoriaNome(categorias: { id: number; nome: string }[], id: number): string {
  return categorias.find((c) => c.id === id)?.nome || 'Outros';
}

export function marcaNome(marcas: { id: number; nome: string }[], id: number): string {
  return marcas.find((m) => m.id === id)?.nome || '';
}
