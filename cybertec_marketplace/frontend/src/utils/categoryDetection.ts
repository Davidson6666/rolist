import { CATEGORIAS } from '../types';

export interface CategoryKeywordRule {
  category: string;
  terms: string[];
}

const normalize = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR');

// Termos específicos vêm antes dos genéricos para evitar, por exemplo,
// classificar "fan para gabinete" apenas como gabinete.
export const CATEGORY_KEYWORDS: CategoryKeywordRule[] = [
  { category: 'Placas de vídeo', terms: ['placa de video', 'placa grafica', 'gpu', 'geforce', 'radeon', 'arc graphics', 'rtx ', 'gtx ', 'rx 5', 'rx 6', 'rx 7', 'intel arc'] },
  { category: 'Placas-mãe', terms: ['placa mae', 'motherboard', 'mainboard', 'chipset', 'socket am4', 'socket am5', 'lga 1700', 'z790', 'b760', 'b650', 'x670', 'b550', 'a520'] },
  { category: 'Memória RAM', terms: ['memoria ram', 'ram ddr', 'ddr3', 'ddr4', 'ddr5', 'pente de memoria', 'memoria sodimm', 'sodimm', 'dim m', 'kingston fury', 'vengeance'] },
  { category: 'SSDs e HDDs', terms: ['ssd', 'hdd', 'hd externo', 'nvme', 'm.2', 'disco rigido', 'hard disk', 'sata 3', 'ssd sata', 'cartao sd', 'micro sd', 'pendrive', 'flash drive'] },
  { category: 'Processadores', terms: ['processador', 'cpu', 'ryzen', 'threadripper', 'core i3', 'core i5', 'core i7', 'core i9', 'pentium', 'celeron', 'xeon', 'athlon', 'epyc'] },
  { category: 'PCs completos', terms: ['pc gamer', 'pc montado', 'computador completo', 'desktop gamer', 'computador gamer', 'setup gamer', 'workstation completa', 'computador ', 'desktop '] },
  { category: 'Notebooks', terms: ['notebook', 'laptop', 'macbook', 'chromebook', 'ultrabook'] },
  { category: 'Monitores', terms: ['monitor', 'ultrawide', 'display gamer', 'tela gamer', 'painel ips', 'painel va', 'monitor oled'] },
  { category: 'Ventoinhas', terms: ['ventoinha', 'fan 120', 'fan 140', 'fan rgb', 'cooler fan', 'case fan', 'kit fan', 'fan pwm'] },
  { category: 'Coolers', terms: ['water cooler', 'watercooler', 'watercooling', 'air cooler', 'cpu cooler', 'cooler de processador', 'dissipador', 'radiador aios', 'aio 240', 'aio 360', 'cooler '] },
  { category: 'Fontes', terms: ['fonte atx', 'fonte modular', 'fonte 80 plus', 'psu', 'fonte gamer', 'fonte 500w', 'fonte 550w', 'fonte 600w', 'fonte 650w', 'fonte 750w', 'fonte 850w', 'fonte 1000w', 'fonte '] },
  { category: 'Gabinetes', terms: ['gabinete', 'case gamer', 'pc case', 'mid tower', 'full tower', 'mini tower', 'mini itx case'] },
  { category: 'Cabos', terms: ['cabo', 'hdmi', 'displayport', 'rj45', 'ethernet', 'usb-c', 'usb a', 'thunderbolt', 'vga', 'dvi', 'sata', 'adaptador de video', 'extensor usb'] },
  { category: 'Teclados', terms: ['teclado', 'keyboard', 'switch red', 'switch blue', 'switch brown', 'keycap'] },
  { category: 'Mouses', terms: ['mouse', 'mouses', 'mousepad', 'dpi', 'trackball'] },
  { category: 'Headsets', terms: ['headset', 'fone de ouvido', 'headphone', 'earphone', 'fone bluetooth', 'microfone usb', 'microfone gamer', 'soundbar', 'caixa de som'] },
  { category: 'Webcams', terms: ['webcam', 'camera usb', 'camera para pc', 'camera gamer', 'captura 4k'] },
  { category: 'Redes e conectividade', terms: ['roteador', 'router', 'switch de rede', 'access point', 'repetidor', 'modem', 'placa de rede', 'adaptador wifi', 'wi-fi 6', 'mesh', 'onu', 'hub ethernet'] },
  { category: 'Impressoras', terms: ['impressora', 'multifuncional', 'toner', 'cartucho', 'plotter', 'scanner', 'etiquetadora'] },
  { category: 'Acessórios', terms: ['hub usb', 'dock', 'docking station', 'suporte para notebook', 'suporte vesa', 'adaptador', 'leitor de cartao', 'mesa digitalizadora', 'controle gamer', 'gamepad'] },
];

export function detectCategoryFromText(text: string): string | null {
  const normalized = normalize(text);
  const category = CATEGORY_KEYWORDS.find(({ terms }) => terms.some((term) => normalized.includes(term)))?.category;
  return category && CATEGORIAS.some((item) => item.nome === category) ? category : null;
}
