export interface User {
  id: string;
  nome: string;
  email: string;
}

export interface Listing {
  id: string;
  vendedor_id: string;
  categoria_id: number;
  brand_id: number;
  titulo: string;
  descricao?: string;
  preco: number | string;
  status: string;
  destacado: boolean;
  condicao?: string;
  localizacao?: string;
  criado_em?: string;
  foto_principal?: string;
  vendedor_nome?: string;
  categoria_nome?: string;
  brand_nome?: string;
}

export interface ListingDetail {
  listing: Listing;
  fotos: string[];
  specs: Record<string, unknown>[];
}

export interface Plan {
  id: number;
  nome: string;
  preco_reais: number | string;
  duracao_dias: number;
}

export interface Category {
  id: number;
  nome: string;
}

export interface Brand {
  id: number;
  nome: string;
}

export const CATEGORIAS: Category[] = [
  { id: 1, nome: 'Processadores' },
  { id: 2, nome: 'Placas de vídeo' },
  { id: 3, nome: 'Memória RAM' },
  { id: 4, nome: 'SSDs e HDDs' },
  { id: 5, nome: 'Placas-mãe' },
  { id: 6, nome: 'Fontes' },
  { id: 7, nome: 'Periféricos' },
  { id: 8, nome: 'Notebooks' },
  { id: 9, nome: 'Gabinetes' },
  { id: 10, nome: 'Monitores' },
  { id: 11, nome: 'Cabos' },
  { id: 12, nome: 'Teclados' },
  { id: 13, nome: 'Mouses' },
  { id: 14, nome: 'Headsets' },
  { id: 15, nome: 'Coolers' },
  { id: 16, nome: 'Ventoinhas' },
  { id: 17, nome: 'PCs completos' },
  { id: 18, nome: 'Webcams' },
  { id: 19, nome: 'Redes e conectividade' },
  { id: 20, nome: 'Impressoras' },
  { id: 21, nome: 'Acessórios' },
];

export const MARCAS: Brand[] = [
  { id: 1, nome: 'Intel' },
  { id: 2, nome: 'AMD' },
  { id: 3, nome: 'NVIDIA' },
  { id: 4, nome: 'Kingston' },
  { id: 5, nome: 'Corsair' },
  { id: 6, nome: 'ASUS' },
  { id: 7, nome: 'Gigabyte' },
  { id: 8, nome: 'MSI' },
  { id: 9, nome: 'Samsung' },
  { id: 10, nome: 'WD' },
  { id: 11, nome: 'Seagate' },
  { id: 12, nome: 'Razer' },
  { id: 13, nome: 'Logitech' },
  { id: 14, nome: 'SteelSeries' },
];

export const CONDICOES = ['novo', 'seminovo', 'usado', 'para_pecas'] as const;
