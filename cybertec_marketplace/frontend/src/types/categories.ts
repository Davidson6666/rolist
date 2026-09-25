export type FieldType = 'text' | 'number' | 'select' | 'multiselect' | 'textarea' | 'checkbox';

export interface CategoryField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  hint?: string;
  /** Seção do formulário em que o campo aparece (ex.: "Tela", "Bateria"). */
  group?: string;
  /**
   * Todo campo "select" ganha automaticamente a opção "Outro (digitar)",
   * para modelos antigos ou valores fora da lista. Estes atributos ajustam
   * o texto dessa opção e o tipo do campo digitado.
   */
  customLabel?: string;
  customType?: 'text' | 'number';
  customPlaceholder?: string;
  noCustom?: boolean;
}

export interface CategoryConfig {
  id: number;
  nome: string;
  fields: CategoryField[];
}

// ---------------------------------------------------------------------------
// Listas reutilizadas entre categorias
// ---------------------------------------------------------------------------

const CPU_SOCKETS = [
  'Intel LGA 775', 'Intel LGA 1156', 'Intel LGA 1155', 'Intel LGA 1150', 'Intel LGA 1151',
  'Intel LGA 1151 v2', 'Intel LGA 1200', 'Intel LGA 1700', 'Intel LGA 1851',
  'Intel LGA 1366', 'Intel LGA 2011', 'Intel LGA 2011-3', 'Intel LGA 2066',
  'AMD AM2', 'AMD AM2+', 'AMD AM3', 'AMD AM3+', 'AMD FM1', 'AMD FM2', 'AMD FM2+',
  'AMD AM4', 'AMD AM5', 'AMD sTRX4', 'AMD sTR5', 'Soldado na placa (BGA)',
];

const RAM_TYPES = ['SDRAM', 'DDR', 'DDR2', 'DDR3', 'DDR3L', 'DDR4', 'DDR5'];

const CPU_LINES = [
  'Intel Celeron', 'Intel Pentium', 'Intel Pentium Dual Core', 'Intel Pentium Gold', 'Intel Atom',
  'Intel Core 2 Duo', 'Intel Core 2 Quad', 'Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9',
  'Intel Core 3', 'Intel Core 5', 'Intel Core 7', 'Intel Core Ultra 5', 'Intel Core Ultra 7', 'Intel Core Ultra 9',
  'Intel Xeon', 'AMD Sempron', 'AMD Athlon', 'AMD Athlon II', 'AMD Phenom', 'AMD Phenom II',
  'AMD FX', 'AMD A4', 'AMD A6', 'AMD A8', 'AMD A10', 'AMD A12',
  'AMD Ryzen 3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'AMD Ryzen AI', 'AMD Threadripper',
  'Apple M1', 'Apple M1 Pro/Max', 'Apple M2', 'Apple M2 Pro/Max', 'Apple M3', 'Apple M3 Pro/Max', 'Apple M4', 'Apple M4 Pro/Max',
  'Qualcomm Snapdragon X', 'MediaTek',
];

const CPU_GENERATIONS = [
  '1ª geração', '2ª geração', '3ª geração', '4ª geração', '5ª geração', '6ª geração', '7ª geração',
  '8ª geração', '9ª geração', '10ª geração', '11ª geração', '12ª geração', '13ª geração', '14ª geração',
  'Core Ultra Série 1', 'Core Ultra Série 2', 'Ryzen 1000', 'Ryzen 2000', 'Ryzen 3000', 'Ryzen 4000',
  'Ryzen 5000', 'Ryzen 6000', 'Ryzen 7000', 'Ryzen 8000', 'Ryzen 9000', 'Não se aplica',
];

const WIRELESS_MODES = [
  'Somente com fio',
  'Mono mode (1 conexão sem fio)',
  'Dual mode (2 conexões)',
  'Tri mode (3 conexões)',
  'Quad mode (4 conexões)',
];

const WIFI_STANDARDS = [
  'Wi-Fi 802.11 b/g', 'Wi-Fi 4 (802.11n)', 'Wi-Fi 5 (802.11ac)', 'Wi-Fi 6 (802.11ax)',
  'Wi-Fi 6E', 'Wi-Fi 7 (802.11be)', 'Sem Wi-Fi',
];

const LIGHTING = ['Sem iluminação', 'LED cor única', 'RGB', 'ARGB (endereçável)'];

const OPERATING_SYSTEMS = [
  'Windows 11', 'Windows 10', 'Windows 8.1', 'Windows 7', 'Windows XP', 'Linux', 'macOS', 'ChromeOS', 'Sem sistema operacional',
];

const VOLTAGE = ['Bivolt automático', 'Bivolt com chave seletora', '110V', '220V'];

/** Campos de estado, garantia e itens inclusos, comuns a todos os produtos. */
const COMMON_FIELDS: CategoryField[] = [
  { id: 'estado_detalhado', label: 'Estado de conservação', type: 'select', required: false, group: 'Estado, garantia e itens inclusos', options: ['Lacrado', 'Aberto, nunca usado', 'Excelente (sem marcas)', 'Muito bom (marcas leves)', 'Bom (marcas visíveis)', 'Com defeito / para peças'] },
  { id: 'tempo_uso', label: 'Tempo de uso', type: 'text', required: false, group: 'Estado, garantia e itens inclusos', placeholder: 'Ex: 1 ano e 3 meses' },
  { id: 'garantia', label: 'Garantia', type: 'select', required: false, group: 'Estado, garantia e itens inclusos', options: ['Sem garantia', 'Garantia do vendedor', 'Garantia do fabricante (ativa)', 'Garantia de loja'] },
  { id: 'garantia_meses', label: 'Garantia restante (meses)', type: 'number', required: false, group: 'Estado, garantia e itens inclusos', placeholder: 'Ex: 6' },
  { id: 'caixa_original', label: 'Acompanha caixa original', type: 'checkbox', required: false, group: 'Estado, garantia e itens inclusos' },
  { id: 'nota_fiscal', label: 'Possui nota fiscal', type: 'checkbox', required: false, group: 'Estado, garantia e itens inclusos' },
  { id: 'itens_inclusos', label: 'Itens inclusos', type: 'textarea', required: false, group: 'Estado, garantia e itens inclusos', placeholder: 'Ex: Cabo, manual, receptor USB, parafusos...' },
  { id: 'defeitos', label: 'Defeitos, reparos ou observações', type: 'textarea', required: false, group: 'Estado, garantia e itens inclusos', placeholder: 'Descreva qualquer defeito, peça trocada ou detalhe importante. Se não houver, deixe em branco.' },
];

export const CATEGORY_FIELDS: Record<string, CategoryField[]> = {
  // ---------------------------------------------------------------------------
  'Notebooks': [
    { id: 'modelo', label: 'Modelo do notebook', type: 'text', required: true, group: 'Identificação', placeholder: 'Ex: ASUS X451CA, Dell Inspiron 15 3000' },
    { id: 'part_number', label: 'Part number / código', type: 'text', required: false, group: 'Identificação', placeholder: 'Ex: X451CA-VX024H (etiqueta embaixo)' },
    { id: 'ano', label: 'Ano de fabricação', type: 'number', required: false, group: 'Identificação', placeholder: 'Ex: 2014' },
    { id: 'cor', label: 'Cor', type: 'text', required: false, group: 'Identificação', placeholder: 'Ex: Preto' },
    { id: 'processador', label: 'Linha do processador', type: 'select', required: true, group: 'Processador', options: CPU_LINES },
    { id: 'processador_modelo', label: 'Modelo exato do processador', type: 'text', required: false, group: 'Processador', placeholder: 'Ex: i3-2375M, Ryzen 5 5500U' },
    { id: 'processador_geracao', label: 'Geração', type: 'select', required: false, group: 'Processador', options: CPU_GENERATIONS },
    { id: 'processador_frequencia', label: 'Frequência (GHz)', type: 'number', required: false, group: 'Processador', placeholder: 'Ex: 1.5' },
    { id: 'processador_nucleos', label: 'Núcleos / threads', type: 'text', required: false, group: 'Processador', placeholder: 'Ex: 2 núcleos / 4 threads' },
    { id: 'ram', label: 'Memória RAM (GB)', type: 'number', required: true, group: 'Memória', placeholder: 'Ex: 8' },
    { id: 'ram_tipo', label: 'Tipo de memória', type: 'select', required: false, group: 'Memória', options: ['DDR2', 'DDR3', 'DDR3L', 'DDR4', 'DDR5', 'LPDDR3', 'LPDDR4', 'LPDDR4X', 'LPDDR5', 'LPDDR5X', 'Unificada (Apple)'] },
    { id: 'ram_frequencia', label: 'Frequência da memória (MHz)', type: 'number', required: false, group: 'Memória', placeholder: 'Ex: 1600' },
    { id: 'ram_slots', label: 'Slots de memória', type: 'select', required: false, group: 'Memória', options: ['1 slot', '2 slots', 'Soldada na placa', 'Soldada + 1 slot livre'] },
    { id: 'ram_maxima', label: 'Memória máxima suportada (GB)', type: 'number', required: false, group: 'Memória', placeholder: 'Ex: 16' },
    { id: 'armazenamento_tipo', label: 'Tipo de armazenamento', type: 'select', required: true, group: 'Armazenamento', options: ['SSD NVMe', 'SSD SATA', 'SSD mSATA', 'eMMC', 'HDD', 'SSHD (híbrido)', 'SSD + HDD'] },
    { id: 'armazenamento_capacidade', label: 'Capacidade', type: 'select', required: true, group: 'Armazenamento', options: ['32GB', '64GB', '120GB', '128GB', '240GB', '256GB', '320GB', '480GB', '500GB', '512GB', '640GB', '750GB', '1TB', '2TB', '4TB'] },
    { id: 'armazenamento_extra', label: 'Armazenamento adicional', type: 'text', required: false, group: 'Armazenamento', placeholder: 'Ex: HD 1TB no lugar do DVD (caddy)' },
    { id: 'slot_ssd_livre', label: 'Tem slot livre para outro SSD/HD', type: 'checkbox', required: false, group: 'Armazenamento' },
    { id: 'gpu_tipo', label: 'Vídeo', type: 'select', required: true, group: 'Placa de vídeo', options: ['Integrado', 'Dedicado', 'Integrado + dedicado (híbrido)'] },
    { id: 'gpu', label: 'Modelo da placa de vídeo', type: 'text', required: false, group: 'Placa de vídeo', placeholder: 'Ex: Intel HD 3000, GeForce GTX 1650, RTX 4060' },
    { id: 'gpu_vram', label: 'Memória de vídeo dedicada', type: 'select', required: false, group: 'Placa de vídeo', options: ['Compartilhada', '1GB', '2GB', '4GB', '6GB', '8GB', '12GB', '16GB'] },
    { id: 'tela', label: 'Tamanho da tela', type: 'select', required: true, group: 'Tela', options: ['10.1"', '11.6"', '12.5"', '13"', '13.3"', '14"', '15"', '15.6"', '16"', '17"', '17.3"', '18"'] },
    { id: 'resolucao', label: 'Resolução', type: 'select', required: true, group: 'Tela', options: ['1366 x 768 (HD)', '1600 x 900 (HD+)', '1920 x 1080 (Full HD)', '1920 x 1200 (WUXGA)', '2560 x 1440 (QHD)', '2560 x 1600 (WQXGA)', '2880 x 1800 (Retina)', '3840 x 2160 (4K)'] },
    { id: 'painel', label: 'Tipo de painel', type: 'select', required: false, group: 'Tela', options: ['TN', 'IPS', 'VA', 'OLED', 'Mini-LED'] },
    { id: 'taxa_atualizacao', label: 'Taxa de atualização', type: 'select', required: false, group: 'Tela', options: ['60Hz', '90Hz', '120Hz', '144Hz', '165Hz', '240Hz'] },
    { id: 'acabamento_tela', label: 'Acabamento da tela', type: 'select', required: false, group: 'Tela', options: ['Fosca (antirreflexo)', 'Brilhante (glossy)'] },
    { id: 'touch', label: 'Tela touchscreen', type: 'checkbox', required: false, group: 'Tela' },
    { id: 'estado_tela', label: 'Estado da tela', type: 'select', required: false, group: 'Tela', options: ['Perfeita', 'Riscos leves', 'Manchas', 'Pixel morto', 'Trincada'] },
    { id: 'bateria_estado', label: 'Estado da bateria', type: 'select', required: true, group: 'Bateria e carregador', options: ['Boa (segura carga normalmente)', 'Autonomia reduzida', 'Viciada (dura pouco)', 'Não segura carga (só na tomada)', 'Sem bateria', 'Estufada'] },
    { id: 'bateria', label: 'Autonomia aproximada (horas)', type: 'number', required: false, group: 'Bateria e carregador', placeholder: 'Ex: 3' },
    { id: 'carregador', label: 'Carregador', type: 'select', required: false, group: 'Bateria e carregador', options: ['Original', 'Paralelo / compatível', 'Não acompanha'] },
    { id: 'carregador_potencia', label: 'Potência do carregador (W)', type: 'number', required: false, group: 'Bateria e carregador', placeholder: 'Ex: 65' },
    { id: 'portas', label: 'Portas e conexões', type: 'multiselect', required: false, group: 'Conectividade', options: ['USB-A 2.0', 'USB-A 3.x', 'USB-C', 'USB-C com carregamento', 'Thunderbolt', 'HDMI', 'VGA', 'Mini DisplayPort', 'Ethernet (RJ45)', 'Leitor de cartão SD', 'P2 (fone/microfone)', 'Leitor de DVD'] },
    { id: 'wifi', label: 'Wi-Fi', type: 'select', required: false, group: 'Conectividade', options: WIFI_STANDARDS },
    { id: 'bluetooth', label: 'Bluetooth', type: 'checkbox', required: false, group: 'Conectividade' },
    { id: 'sistema', label: 'Sistema operacional', type: 'select', required: false, group: 'Sistema e extras', options: OPERATING_SYSTEMS },
    { id: 'licenca', label: 'Licença do sistema', type: 'select', required: false, group: 'Sistema e extras', options: ['Original ativada', 'Não ativada', 'Não se aplica'] },
    { id: 'teclado_layout', label: 'Layout do teclado', type: 'select', required: false, group: 'Sistema e extras', options: ['ABNT2 (com Ç)', 'US (internacional)', 'Outro idioma'] },
    { id: 'recursos', label: 'Recursos', type: 'multiselect', required: false, group: 'Sistema e extras', options: ['Teclado retroiluminado', 'Teclado numérico', 'Webcam', 'Leitor de digital', 'Reconhecimento facial', 'Caneta (stylus)', 'Conversível 2 em 1'] },
    { id: 'peso', label: 'Peso (kg)', type: 'number', required: false, group: 'Sistema e extras', placeholder: 'Ex: 2.1' },
  ],

  // ---------------------------------------------------------------------------
  'Placas de vídeo': [
    { id: 'chip', label: 'Fabricante do chip', type: 'select', required: true, group: 'Identificação', options: ['NVIDIA', 'AMD / ATI', 'Intel'] },
    { id: 'modelo', label: 'Modelo', type: 'text', required: true, group: 'Identificação', placeholder: 'Ex: GTX 750 Ti, RX 580, RTX 4070 Super' },
    { id: 'versao', label: 'Versão / linha da fabricante', type: 'text', required: false, group: 'Identificação', placeholder: 'Ex: Dual OC, TUF Gaming, Windforce' },
    { id: 'memoria', label: 'Memória (VRAM)', type: 'select', required: true, group: 'Memória e desempenho', options: ['256MB', '512MB', '1GB', '2GB', '3GB', '4GB', '6GB', '8GB', '10GB', '11GB', '12GB', '16GB', '20GB', '24GB', '32GB'] },
    { id: 'memoria_tipo', label: 'Tipo de memória', type: 'select', required: false, group: 'Memória e desempenho', options: ['DDR2', 'DDR3', 'GDDR3', 'GDDR5', 'GDDR5X', 'GDDR6', 'GDDR6X', 'GDDR7', 'HBM2'] },
    { id: 'barramento', label: 'Barramento de memória', type: 'select', required: false, group: 'Memória e desempenho', options: ['64 bits', '96 bits', '128 bits', '192 bits', '256 bits', '320 bits', '352 bits', '384 bits', '512 bits'] },
    { id: 'clock_base', label: 'Clock base (MHz)', type: 'number', required: false, group: 'Memória e desempenho', placeholder: 'Ex: 1530' },
    { id: 'clock_boost', label: 'Clock boost (MHz)', type: 'number', required: false, group: 'Memória e desempenho', placeholder: 'Ex: 1785' },
    { id: 'interface', label: 'Interface', type: 'select', required: true, group: 'Conexões e energia', options: ['AGP', 'PCI', 'PCIe 1.0', 'PCIe 2.0', 'PCIe 3.0', 'PCIe 4.0', 'PCIe 5.0'] },
    { id: 'conectores', label: 'Conector de energia', type: 'select', required: false, group: 'Conexões e energia', options: ['Sem conector (energia pelo slot)', '1x 6 pinos', '1x 8 pinos', '6 + 8 pinos', '2x 6 pinos', '2x 8 pinos', '3x 8 pinos', '12VHPWR / 12V-2x6 (16 pinos)'] },
    { id: 'consumo', label: 'Consumo (W)', type: 'number', required: false, group: 'Conexões e energia', placeholder: 'Ex: 150' },
    { id: 'fonte_recomendada', label: 'Fonte recomendada (W)', type: 'number', required: false, group: 'Conexões e energia', placeholder: 'Ex: 500' },
    { id: 'saidas', label: 'Saídas de vídeo', type: 'multiselect', required: false, group: 'Conexões e energia', options: ['HDMI', 'DisplayPort', 'DVI-D', 'DVI-I', 'VGA', 'USB-C', 'Mini DisplayPort'] },
    { id: 'ventoinhas', label: 'Refrigeração', type: 'select', required: false, group: 'Físico', options: ['Passiva (sem fan)', '1 fan', '2 fans', '3 fans', 'Blower (turbina)', 'Water cooler'] },
    { id: 'comprimento', label: 'Comprimento (mm)', type: 'number', required: false, group: 'Físico', placeholder: 'Ex: 240' },
    { id: 'slots', label: 'Espessura (slots)', type: 'select', required: false, group: 'Físico', options: ['1 slot', '2 slots', '2.5 slots', '3 slots ou mais'] },
    { id: 'low_profile', label: 'Low profile (perfil baixo)', type: 'checkbox', required: false, group: 'Físico' },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Físico', options: LIGHTING },
    { id: 'mineracao', label: 'Já foi usada para mineração', type: 'checkbox', required: false, group: 'Histórico de uso' },
    { id: 'manutencao', label: 'Pasta térmica / thermal pads trocados', type: 'checkbox', required: false, group: 'Histórico de uso' },
    { id: 'temperatura', label: 'Temperatura em uso (°C)', type: 'text', required: false, group: 'Histórico de uso', placeholder: 'Ex: 45 em repouso / 72 em jogo' },
  ],

  // ---------------------------------------------------------------------------
  'Monitores': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Tela', placeholder: 'Ex: LG 24MK430H' },
    { id: 'tamanho', label: 'Tamanho', type: 'select', required: true, group: 'Tela', options: ['15"', '17"', '18.5"', '19"', '19.5"', '20"', '21.5"', '22"', '23"', '23.8"', '24"', '25"', '27"', '28"', '29"', '30"', '31.5"', '32"', '34"', '38"', '43"', '49"'] },
    { id: 'resolucao', label: 'Resolução', type: 'select', required: true, group: 'Tela', options: ['1280 x 1024', '1366 x 768 (HD)', '1440 x 900', '1600 x 900 (HD+)', '1680 x 1050', '1920 x 1080 (Full HD)', '1920 x 1200', '2560 x 1080 (UW Full HD)', '2560 x 1440 (QHD)', '3440 x 1440 (UW QHD)', '3840 x 2160 (4K)', '5120 x 1440', '5120 x 2880 (5K)'] },
    { id: 'proporcao', label: 'Proporção', type: 'select', required: false, group: 'Tela', options: ['4:3', '5:4', '16:9', '16:10', '21:9 (ultrawide)', '32:9 (super ultrawide)'] },
    { id: 'painel', label: 'Tipo de painel', type: 'select', required: true, group: 'Tela', options: ['TN', 'IPS', 'VA', 'OLED', 'QD-OLED', 'Mini-LED', 'PLS', 'LCD (CCFL antigo)'] },
    { id: 'refreshRate', label: 'Taxa de atualização', type: 'select', required: true, group: 'Tela', options: ['60Hz', '75Hz', '100Hz', '120Hz', '144Hz', '155Hz', '165Hz', '170Hz', '180Hz', '200Hz', '240Hz', '280Hz', '360Hz', '480Hz', '500Hz'] },
    { id: 'tempoResposta', label: 'Tempo de resposta (ms)', type: 'number', required: false, group: 'Tela', placeholder: 'Ex: 1' },
    { id: 'curvo', label: 'Tela curva', type: 'checkbox', required: false, group: 'Tela' },
    { id: 'hdr', label: 'HDR', type: 'select', required: false, group: 'Imagem', options: ['Sem HDR', 'HDR10', 'DisplayHDR 400', 'DisplayHDR 600', 'DisplayHDR 1000', 'DisplayHDR True Black'] },
    { id: 'sincronizacao', label: 'Sincronização', type: 'select', required: false, group: 'Imagem', options: ['Nenhuma', 'AMD FreeSync', 'FreeSync Premium', 'G-Sync Compatible', 'NVIDIA G-Sync'] },
    { id: 'estado_tela', label: 'Estado da tela', type: 'select', required: false, group: 'Imagem', options: ['Perfeita', 'Pixel morto', 'Manchas / vazamento de luz', 'Burn-in (marca fixa)', 'Riscos'] },
    { id: 'entradas', label: 'Entradas', type: 'multiselect', required: false, group: 'Conexões', options: ['VGA', 'DVI', 'HDMI', 'DisplayPort', 'Mini DisplayPort', 'USB-C', 'Hub USB', 'Saída P2 de áudio'] },
    { id: 'alto_falantes', label: 'Alto-falantes embutidos', type: 'checkbox', required: false, group: 'Conexões' },
    { id: 'ajustes', label: 'Ajustes da base', type: 'multiselect', required: false, group: 'Físico', options: ['Inclinação', 'Altura', 'Giro lateral', 'Pivot (vertical)', 'Furação VESA'] },
    { id: 'fonte', label: 'Fonte de energia', type: 'select', required: false, group: 'Físico', options: ['Interna', 'Externa (acompanha)', 'Externa (não acompanha)'] },
  ],

  // ---------------------------------------------------------------------------
  'Memória RAM': [
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, group: 'Especificações', options: [...RAM_TYPES, 'LPDDR (soldada)'] },
    { id: 'formato', label: 'Formato', type: 'select', required: true, group: 'Especificações', options: ['DIMM (desktop)', 'SO-DIMM (notebook)'] },
    { id: 'capacidade', label: 'Capacidade total', type: 'select', required: true, group: 'Especificações', options: ['256MB', '512MB', '1GB', '2GB', '4GB', '6GB', '8GB', '12GB', '16GB', '24GB', '32GB', '48GB', '64GB', '96GB', '128GB'] },
    { id: 'modulos', label: 'Quantidade de módulos', type: 'select', required: true, group: 'Especificações', options: ['1 pente', '2 pentes (kit)', '4 pentes (kit)', '8 pentes'] },
    { id: 'velocidade', label: 'Frequência (MHz)', type: 'select', required: true, group: 'Especificações', options: ['266', '333', '400', '533', '667', '800', '1066', '1333', '1600', '1866', '2133', '2400', '2666', '2933', '3000', '3200', '3600', '4000', '4400', '4800', '5200', '5600', '6000', '6400', '7200', '8000'], customType: 'number', customLabel: 'Outra frequência (digitar)' },
    { id: 'latencia', label: 'Latência (CL)', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: CL16' },
    { id: 'voltagem', label: 'Voltagem', type: 'select', required: false, group: 'Especificações', options: ['1.8V', '1.5V', '1.35V (low voltage)', '1.25V', '1.2V', '1.1V'] },
    { id: 'ecc', label: 'ECC', type: 'select', required: false, group: 'Especificações', options: ['Não ECC (comum)', 'ECC', 'ECC Registrada (servidor)'] },
    { id: 'perfil', label: 'Perfil de overclock', type: 'select', required: false, group: 'Extras', options: ['Nenhum', 'Intel XMP', 'AMD EXPO'] },
    { id: 'dissipador', label: 'Com dissipador', type: 'checkbox', required: false, group: 'Extras' },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Extras', options: LIGHTING },
    { id: 'modelo', label: 'Modelo / part number', type: 'text', required: false, group: 'Extras', placeholder: 'Ex: KVR16N11/8, Fury Beast' },
  ],

  // ---------------------------------------------------------------------------
  'Processadores': [
    { id: 'marca', label: 'Marca', type: 'select', required: true, options: ['Intel', 'AMD'] },
    { id: 'modelo', label: 'Linha', type: 'select', required: true, group: 'Identificação', options: CPU_LINES },
    { id: 'modelo_exato', label: 'Modelo exato', type: 'text', required: true, group: 'Identificação', placeholder: 'Ex: i5-10400F, Ryzen 5 5600, Core 2 Duo E8400' },
    { id: 'geracao', label: 'Geração', type: 'select', required: false, group: 'Identificação', options: CPU_GENERATIONS },
    { id: 'socket', label: 'Socket', type: 'select', required: true, group: 'Identificação', options: CPU_SOCKETS },
    { id: 'nucleos', label: 'Núcleos', type: 'number', required: true, group: 'Desempenho', placeholder: 'Ex: 6' },
    { id: 'threads', label: 'Threads', type: 'number', required: true, group: 'Desempenho', placeholder: 'Ex: 12' },
    { id: 'frequencia', label: 'Frequência base (GHz)', type: 'number', required: false, group: 'Desempenho', placeholder: 'Ex: 2.9' },
    { id: 'turbo', label: 'Frequência turbo (GHz)', type: 'number', required: false, group: 'Desempenho', placeholder: 'Ex: 4.3' },
    { id: 'cache', label: 'Cache L3 (MB)', type: 'number', required: false, group: 'Desempenho', placeholder: 'Ex: 12' },
    { id: 'tdp', label: 'TDP (W)', type: 'number', required: false, group: 'Desempenho', placeholder: 'Ex: 65' },
    { id: 'litografia', label: 'Litografia', type: 'text', required: false, group: 'Desempenho', placeholder: 'Ex: 14nm, 7nm' },
    { id: 'memoria_suportada', label: 'Memória suportada', type: 'multiselect', required: false, group: 'Compatibilidade', options: RAM_TYPES },
    { id: 'video_integrado', label: 'Vídeo integrado', type: 'select', required: false, group: 'Compatibilidade', options: ['Sim', 'Não (precisa de placa de vídeo)'] },
    { id: 'video_modelo', label: 'Modelo do vídeo integrado', type: 'text', required: false, group: 'Compatibilidade', placeholder: 'Ex: Intel UHD 630, Radeon Vega 7' },
    { id: 'desbloqueado', label: 'Multiplicador desbloqueado (overclock)', type: 'checkbox', required: false, group: 'Extras' },
    { id: 'cooler_box', label: 'Acompanha cooler box', type: 'checkbox', required: false, group: 'Extras' },
    { id: 'pinos', label: 'Estado dos pinos / contatos', type: 'select', required: false, group: 'Extras', options: ['Perfeitos', 'Algum pino torto (funcionando)', 'Pino quebrado'] },
  ],

  // ---------------------------------------------------------------------------
  'Placas-mãe': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: true, group: 'Identificação', placeholder: 'Ex: H510M-HVS, B450M Aorus Elite' },
    { id: 'socket', label: 'Socket', type: 'select', required: true, group: 'Identificação', options: CPU_SOCKETS },
    { id: 'chipset', label: 'Chipset', type: 'text', required: true, group: 'Identificação', placeholder: 'Ex: H61, B450, H510, Z790' },
    { id: 'formato', label: 'Formato', type: 'select', required: true, group: 'Identificação', options: ['ATX', 'Micro-ATX', 'Mini-ITX', 'E-ATX', 'Mini-DTX', 'Proprietário (OEM / Dell, HP, Lenovo)'] },
    { id: 'processadores_suportados', label: 'Processadores suportados', type: 'text', required: false, group: 'Compatibilidade', placeholder: 'Ex: Intel 10ª e 11ª geração' },
    { id: 'processador_incluso', label: 'Processador incluso (kit)', type: 'text', required: false, group: 'Compatibilidade', placeholder: 'Ex: Acompanha i5-10400 (deixe vazio se não)' },
    { id: 'bios_atualizada', label: 'BIOS atualizada', type: 'checkbox', required: false, group: 'Compatibilidade' },
    { id: 'memoria', label: 'Tipo de memória', type: 'select', required: true, group: 'Memória', options: RAM_TYPES },
    { id: 'slots_ram', label: 'Slots de memória', type: 'select', required: false, group: 'Memória', options: ['1', '2', '4', '8'] },
    { id: 'ram_maxima', label: 'Memória máxima (GB)', type: 'number', required: false, group: 'Memória', placeholder: 'Ex: 64' },
    { id: 'ram_frequencia_max', label: 'Frequência máxima da memória (MHz)', type: 'number', required: false, group: 'Memória', placeholder: 'Ex: 3200' },
    { id: 'slots_pcie', label: 'Slots de expansão', type: 'text', required: false, group: 'Expansão e armazenamento', placeholder: 'Ex: 1x PCIe 4.0 x16, 2x PCIe x1' },
    { id: 'pcie_versao', label: 'Versão do PCIe principal', type: 'select', required: false, group: 'Expansão e armazenamento', options: ['PCI / AGP (antigo)', 'PCIe 1.0', 'PCIe 2.0', 'PCIe 3.0', 'PCIe 4.0', 'PCIe 5.0'] },
    { id: 'm2', label: 'Slots M.2', type: 'select', required: false, group: 'Expansão e armazenamento', options: ['Nenhum', '1', '2', '3', '4 ou mais'] },
    { id: 'm2_tipo', label: 'Tipo do M.2', type: 'multiselect', required: false, group: 'Expansão e armazenamento', options: ['SATA', 'NVMe PCIe 3.0', 'NVMe PCIe 4.0', 'NVMe PCIe 5.0'] },
    { id: 'sata', label: 'Portas SATA', type: 'number', required: false, group: 'Expansão e armazenamento', placeholder: 'Ex: 4' },
    { id: 'ide', label: 'Porta IDE', type: 'checkbox', required: false, group: 'Expansão e armazenamento' },
    { id: 'saidas_video', label: 'Saídas de vídeo', type: 'multiselect', required: false, group: 'Painel traseiro', options: ['VGA', 'DVI', 'HDMI', 'DisplayPort', 'Nenhuma'] },
    { id: 'usb', label: 'Portas USB traseiras', type: 'text', required: false, group: 'Painel traseiro', placeholder: 'Ex: 2x USB 3.2, 4x USB 2.0, 1x USB-C' },
    { id: 'rede', label: 'Rede cabeada', type: 'select', required: false, group: 'Painel traseiro', options: ['10/100 Mbps', 'Gigabit (1 Gbps)', '2.5 Gbps', '5 Gbps', '10 Gbps'] },
    { id: 'ps2', label: 'Porta PS/2', type: 'checkbox', required: false, group: 'Painel traseiro' },
    { id: 'wifi', label: 'Wi-Fi integrado', type: 'checkbox', required: false, group: 'Painel traseiro' },
    { id: 'bluetooth', label: 'Bluetooth integrado', type: 'checkbox', required: false, group: 'Painel traseiro' },
    { id: 'audio', label: 'Áudio', type: 'text', required: false, group: 'Painel traseiro', placeholder: 'Ex: Realtek ALC897, 7.1 canais' },
    { id: 'alimentacao_cpu', label: 'Conector de energia da CPU', type: 'select', required: false, group: 'Extras', options: ['4 pinos', '8 pinos', '8 + 4 pinos', '2x 8 pinos'] },
    { id: 'espelho', label: 'Acompanha espelho traseiro', type: 'checkbox', required: false, group: 'Extras' },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Extras', options: LIGHTING },
  ],

  // ---------------------------------------------------------------------------
  'SSDs e HDDs': [
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, group: 'Especificações', options: ['SSD SATA 2.5"', 'SSD M.2 SATA', 'SSD M.2 NVMe', 'SSD mSATA', 'HDD 3.5" (desktop)', 'HDD 2.5" (notebook)', 'SSHD (híbrido)', 'SSD externo', 'HD externo', 'Pendrive', 'Cartão de memória'] },
    { id: 'capacidade', label: 'Capacidade', type: 'select', required: true, group: 'Especificações', options: ['16GB', '32GB', '64GB', '80GB', '120GB', '128GB', '160GB', '240GB', '250GB', '256GB', '320GB', '480GB', '500GB', '512GB', '640GB', '750GB', '960GB', '1TB', '2TB', '3TB', '4TB', '6TB', '8TB', '10TB', '12TB', '16TB', '18TB', '20TB'] },
    { id: 'interface', label: 'Interface', type: 'select', required: true, group: 'Especificações', options: ['IDE / PATA', 'SATA I', 'SATA II', 'SATA III', 'M.2 SATA', 'NVMe PCIe 3.0', 'NVMe PCIe 4.0', 'NVMe PCIe 5.0', 'USB 2.0', 'USB 3.x', 'USB-C'] },
    { id: 'formato', label: 'Formato físico', type: 'select', required: false, group: 'Especificações', options: ['2.5 polegadas', '3.5 polegadas', 'M.2 2230', 'M.2 2242', 'M.2 2280', 'mSATA', 'Externo'] },
    { id: 'rpm', label: 'Rotação (HDD)', type: 'select', required: false, group: 'Especificações', options: ['5400 RPM', '5900 RPM', '7200 RPM', '10000 RPM', '15000 RPM', 'Não se aplica (SSD)'] },
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: A400, 970 EVO Plus, WD Blue' },
    { id: 'leitura', label: 'Leitura (MB/s)', type: 'number', required: false, group: 'Desempenho', placeholder: 'Ex: 500' },
    { id: 'escrita', label: 'Escrita (MB/s)', type: 'number', required: false, group: 'Desempenho', placeholder: 'Ex: 450' },
    { id: 'dram', label: 'Com cache DRAM', type: 'checkbox', required: false, group: 'Desempenho' },
    { id: 'saude', label: 'Saúde do disco (%)', type: 'number', required: false, group: 'Saúde', placeholder: 'Ex: 98 (CrystalDiskInfo)' },
    { id: 'horas_uso', label: 'Horas ligado', type: 'number', required: false, group: 'Saúde', placeholder: 'Ex: 3200' },
    { id: 'setores_ruins', label: 'Setores com problema', type: 'select', required: false, group: 'Saúde', options: ['Nenhum', 'Alguns setores realocados', 'Com setores defeituosos'] },
    { id: 'dados_apagados', label: 'Dados apagados / formatado', type: 'checkbox', required: false, group: 'Saúde' },
  ],

  // ---------------------------------------------------------------------------
  'Fontes': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: CV650, MWE 550' },
    { id: 'potencia', label: 'Potência', type: 'select', required: true, group: 'Especificações', options: ['200W', '230W', '250W', '300W', '350W', '400W', '450W', '500W', '550W', '600W', '650W', '700W', '750W', '800W', '850W', '1000W', '1200W', '1300W', '1600W'], customType: 'number', customLabel: 'Outra potência (digitar em W)' },
    { id: 'potencia_tipo', label: 'Potência real ou nominal', type: 'select', required: true, group: 'Especificações', options: ['Potência real', 'Potência nominal / genérica'] },
    { id: 'certificacao', label: 'Certificação', type: 'select', required: false, group: 'Especificações', options: ['Sem certificação', '80 Plus', '80 Plus White', '80 Plus Bronze', '80 Plus Silver', '80 Plus Gold', '80 Plus Platinum', '80 Plus Titanium'] },
    { id: 'modularidade', label: 'Modularidade', type: 'select', required: true, group: 'Especificações', options: ['Não modular', 'Semi-modular', 'Full modular'] },
    { id: 'formato', label: 'Formato', type: 'select', required: false, group: 'Especificações', options: ['ATX', 'SFX', 'SFX-L', 'TFX', 'Flex ATX', 'Proprietária (OEM)'] },
    { id: 'pfc', label: 'PFC', type: 'select', required: false, group: 'Especificações', options: ['PFC ativo', 'PFC passivo', 'Sem PFC'] },
    { id: 'tensao', label: 'Tensão de entrada', type: 'select', required: false, group: 'Especificações', options: VOLTAGE },
    { id: 'atx3', label: 'Padrão ATX 3.0 / 3.1', type: 'checkbox', required: false, group: 'Especificações' },
    { id: 'conector_placa', label: 'Conector da placa-mãe', type: 'select', required: false, group: 'Cabos e conectores', options: ['20 pinos', '24 pinos', '20+4 pinos'] },
    { id: 'conector_cpu', label: 'Conector da CPU', type: 'select', required: false, group: 'Cabos e conectores', options: ['1x 4 pinos', '1x 4+4 pinos', '1x 8 pinos', '2x 4+4 pinos', '2x 8 pinos'] },
    { id: 'conector_gpu', label: 'Conectores PCIe para GPU', type: 'select', required: false, group: 'Cabos e conectores', options: ['Nenhum', '1x 6 pinos', '1x 6+2 pinos', '2x 6+2 pinos', '3x 6+2 pinos', '4x 6+2 pinos', '12VHPWR / 12V-2x6'] },
    { id: 'sata', label: 'Conectores SATA', type: 'number', required: false, group: 'Cabos e conectores', placeholder: 'Ex: 6' },
    { id: 'molex', label: 'Conectores Molex', type: 'number', required: false, group: 'Cabos e conectores', placeholder: 'Ex: 3' },
    { id: 'ventoinha', label: 'Ventoinha', type: 'select', required: false, group: 'Cabos e conectores', options: ['80 mm', '120 mm', '135 mm', '140 mm', 'Sem ventoinha (fanless)'] },
    { id: 'cabo_forca', label: 'Acompanha cabo de força', type: 'checkbox', required: false, group: 'Cabos e conectores' },
  ],

  // ---------------------------------------------------------------------------
  'Gabinetes': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: MasterBox Q300L' },
    { id: 'formato', label: 'Formato', type: 'select', required: true, group: 'Especificações', options: ['Mini Tower', 'Mid Tower', 'Full Tower', 'Mini-ITX / SFF', 'Desktop horizontal', 'Open Frame'] },
    { id: 'placa_mae', label: 'Placas-mãe compatíveis', type: 'multiselect', required: true, group: 'Especificações', options: ['Mini-ITX', 'Micro-ATX', 'ATX', 'E-ATX'] },
    { id: 'lateral', label: 'Lateral', type: 'select', required: false, group: 'Especificações', options: ['Vidro temperado', 'Acrílico', 'Aço fechada', 'Mesh / tela'] },
    { id: 'cor', label: 'Cor', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: Preto' },
    { id: 'gpu_max', label: 'GPU máxima (mm)', type: 'number', required: false, group: 'Compatibilidade', placeholder: 'Ex: 330' },
    { id: 'cooler_max', label: 'Cooler máximo (altura em mm)', type: 'number', required: false, group: 'Compatibilidade', placeholder: 'Ex: 160' },
    { id: 'radiador', label: 'Radiadores suportados', type: 'multiselect', required: false, group: 'Compatibilidade', options: ['120 mm', '140 mm', '240 mm', '280 mm', '360 mm', '420 mm', 'Não suporta'] },
    { id: 'fonte_posicao', label: 'Posição da fonte', type: 'select', required: false, group: 'Compatibilidade', options: ['Inferior', 'Superior', 'Frontal / lateral'] },
    { id: 'baias', label: 'Baias para discos', type: 'text', required: false, group: 'Compatibilidade', placeholder: 'Ex: 2x 3.5", 2x 2.5"' },
    { id: 'fans_inclusos', label: 'Fans inclusos', type: 'number', required: false, group: 'Ventilação e extras', placeholder: 'Ex: 3' },
    { id: 'fans_suportados', label: 'Fans suportados (total)', type: 'number', required: false, group: 'Ventilação e extras', placeholder: 'Ex: 6' },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Ventilação e extras', options: LIGHTING },
    { id: 'painel_frontal', label: 'Portas frontais', type: 'text', required: false, group: 'Ventilação e extras', placeholder: 'Ex: 2x USB 3.0, 1x USB-C, P2 áudio' },
    { id: 'fonte_inclusa', label: 'Acompanha fonte', type: 'checkbox', required: false, group: 'Ventilação e extras' },
  ],

  // ---------------------------------------------------------------------------
  'Cabos': [
    { id: 'tipo', label: 'Tipo de cabo', type: 'select', required: true, group: 'Especificações', options: ['HDMI', 'DisplayPort', 'Mini DisplayPort', 'DVI', 'VGA', 'USB-A', 'USB-C', 'Micro-USB', 'Lightning', 'Thunderbolt', 'Ethernet RJ45', 'Coaxial', 'Óptico (Toslink)', 'Áudio P2 3.5mm', 'Áudio P10', 'SATA', 'Força (AC / tripolar)', 'Força ATX / extensor', 'Adaptador / conversor'] },
    { id: 'conector_a', label: 'Conector de uma ponta', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: HDMI macho' },
    { id: 'conector_b', label: 'Conector da outra ponta', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: VGA fêmea' },
    { id: 'versao', label: 'Versão / categoria', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: HDMI 2.1, USB 3.2, Cat 6' },
    { id: 'tamanho', label: 'Comprimento (metros)', type: 'number', required: true, group: 'Especificações', placeholder: 'Ex: 2' },
    { id: 'cor', label: 'Cor', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: Preto' },
    { id: 'quantidade', label: 'Quantidade de unidades', type: 'number', required: false, group: 'Especificações', placeholder: 'Ex: 1' },
    { id: 'recursos', label: 'Recursos', type: 'multiselect', required: false, group: 'Especificações', options: ['Carregamento rápido', 'Transferência de dados', 'Suporta 4K', 'Suporta 8K', 'Trançado (nylon)', 'Blindado'] },
  ],

  // ---------------------------------------------------------------------------
  'Teclados': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Identificação', placeholder: 'Ex: K552 Kumara, G213' },
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, group: 'Identificação', options: ['Mecânico', 'Membrana', 'Semi-mecânico', 'Óptico-mecânico', 'Magnético (Hall Effect)', 'Chiclete / tesoura'] },
    { id: 'tamanho', label: 'Tamanho', type: 'select', required: true, group: 'Identificação', options: ['Full size (100%)', '96%', 'TKL (80%, sem numérico)', '75%', '65%', '60%', 'Compacto / mini'] },
    { id: 'layout', label: 'Layout', type: 'select', required: true, group: 'Identificação', options: ['ABNT2 (com Ç)', 'ABNT', 'US ANSI', 'US Internacional', 'ISO europeu'] },
    { id: 'modo_conexao', label: 'Modo de conexão', type: 'select', required: true, group: 'Conexão', options: WIRELESS_MODES },
    { id: 'conexao', label: 'Conexões disponíveis', type: 'multiselect', required: true, group: 'Conexão', options: ['Com fio USB-A', 'Com fio USB-C', 'PS/2', 'Wireless 2.4GHz (receptor)', 'Bluetooth'] },
    { id: 'cabo_removivel', label: 'Cabo removível', type: 'checkbox', required: false, group: 'Conexão' },
    { id: 'bateria', label: 'Bateria', type: 'select', required: false, group: 'Conexão', options: ['Recarregável integrada', 'Pilhas AA', 'Pilhas AAA', 'Não se aplica (com fio)'] },
    { id: 'autonomia', label: 'Autonomia (horas)', type: 'number', required: false, group: 'Conexão', placeholder: 'Ex: 40' },
    { id: 'switch', label: 'Switch', type: 'text', required: false, group: 'Teclas', placeholder: 'Ex: Outemu Red, Gateron Brown, Cherry MX Blue' },
    { id: 'switch_tipo', label: 'Tipo de switch', type: 'select', required: false, group: 'Teclas', options: ['Linear', 'Tátil', 'Clicky', 'Não se aplica'] },
    { id: 'hot_swap', label: 'Hot-swap (troca switch sem solda)', type: 'checkbox', required: false, group: 'Teclas' },
    { id: 'keycaps', label: 'Keycaps', type: 'select', required: false, group: 'Teclas', options: ['ABS', 'PBT', 'PBT double-shot', 'Não se aplica'] },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Extras', options: [...LIGHTING, 'RGB por tecla'] },
    { id: 'recursos', label: 'Recursos', type: 'multiselect', required: false, group: 'Extras', options: ['Teclas multimídia', 'Knob / roda de volume', 'Apoio de pulso', 'Anti-ghosting / N-key rollover', 'Macros programáveis', 'Software de controle', 'À prova de respingos'] },
    { id: 'kit_mouse', label: 'Kit com mouse', type: 'checkbox', required: false, group: 'Extras' },
  ],

  // ---------------------------------------------------------------------------
  'Mouses': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Identificação', placeholder: 'Ex: X11SE, G305, DeathAdder V2' },
    { id: 'tipo', label: 'Tipo de sensor', type: 'select', required: true, group: 'Identificação', options: ['Óptico', 'Laser', 'Trackball', 'Esfera (antigo)'] },
    { id: 'sensor_modelo', label: 'Modelo do sensor', type: 'text', required: false, group: 'Identificação', placeholder: 'Ex: PixArt PAW3395, HERO 25K' },
    { id: 'formato', label: 'Formato', type: 'select', required: false, group: 'Identificação', options: ['Simétrico', 'Ergonômico destro', 'Ergonômico canhoto', 'Vertical', 'Compacto / viagem'] },
    { id: 'modo_conexao', label: 'Modo de conexão', type: 'select', required: true, group: 'Conexão', options: WIRELESS_MODES },
    { id: 'conexao', label: 'Conexões disponíveis', type: 'multiselect', required: true, group: 'Conexão', options: ['Com fio USB-A', 'Com fio USB-C', 'PS/2', 'Wireless 2.4GHz (receptor)', 'Bluetooth'] },
    { id: 'receptor', label: 'Acompanha receptor USB', type: 'checkbox', required: false, group: 'Conexão' },
    { id: 'cabo', label: 'Tipo de cabo', type: 'select', required: false, group: 'Conexão', options: ['Borracha', 'Trançado (nylon)', 'Paracord (ultraflexível)', 'Não se aplica'] },
    { id: 'dpi', label: 'DPI máximo', type: 'select', required: false, group: 'Desempenho', options: ['800', '1000', '1200', '1600', '2400', '3200', '4000', '6400', '7200', '8000', '10000', '12000', '12800', '16000', '18000', '20000', '25600', '26000', '30000', '32000', '42000'], customType: 'number', customLabel: 'DPI personalizado (digitar)', customPlaceholder: 'Digite o DPI. Ex: 19000' },
    { id: 'dpi_niveis', label: 'Níveis de DPI', type: 'text', required: false, group: 'Desempenho', placeholder: 'Ex: 800 / 1600 / 3200 / 6400' },
    { id: 'polling', label: 'Polling rate', type: 'select', required: false, group: 'Desempenho', options: ['125 Hz', '250 Hz', '500 Hz', '1000 Hz', '2000 Hz', '4000 Hz', '8000 Hz'] },
    { id: 'botoes', label: 'Quantidade de botões', type: 'number', required: false, group: 'Desempenho', placeholder: 'Ex: 6' },
    { id: 'programavel', label: 'Botões programáveis / software', type: 'checkbox', required: false, group: 'Desempenho' },
    { id: 'peso', label: 'Peso (g)', type: 'number', required: false, group: 'Físico', placeholder: 'Ex: 63' },
    { id: 'switches', label: 'Switches dos cliques', type: 'text', required: false, group: 'Físico', placeholder: 'Ex: Huano Blue Shell, Omron, óptico' },
    { id: 'bateria', label: 'Bateria', type: 'select', required: false, group: 'Físico', options: ['Recarregável integrada', 'Pilha AA', 'Pilha AAA', 'Não se aplica (com fio)'] },
    { id: 'autonomia', label: 'Autonomia (horas)', type: 'number', required: false, group: 'Físico', placeholder: 'Ex: 70' },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Físico', options: LIGHTING },
    { id: 'recursos', label: 'Recursos extras', type: 'multiselect', required: false, group: 'Físico', options: ['Base / dock de carregamento', 'Carregamento sem fio', 'Pesos ajustáveis', 'Pés de PTFE (teflon)', 'Carcaça colmeia (furada)', 'Botão de sniper'] },
  ],

  // ---------------------------------------------------------------------------
  'Headsets': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Identificação', placeholder: 'Ex: Cloud Stinger, Kraken X' },
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, group: 'Identificação', options: ['Over-ear (cobre a orelha)', 'On-ear (sobre a orelha)', 'In-ear', 'Earbuds (TWS)', 'Headset gamer'] },
    { id: 'modo_conexao', label: 'Modo de conexão', type: 'select', required: true, group: 'Conexão', options: WIRELESS_MODES },
    { id: 'conexao', label: 'Conexões disponíveis', type: 'multiselect', required: true, group: 'Conexão', options: ['P2 3.5mm (1 plugue)', 'P2 3.5mm (2 plugues)', 'USB-A', 'USB-C', 'Wireless 2.4GHz (receptor)', 'Bluetooth'] },
    { id: 'compatibilidade', label: 'Compatível com', type: 'multiselect', required: false, group: 'Conexão', options: ['PC', 'PS4', 'PS5', 'Xbox One', 'Xbox Series', 'Nintendo Switch', 'Celular'] },
    { id: 'autonomia', label: 'Autonomia (horas)', type: 'number', required: false, group: 'Conexão', placeholder: 'Ex: 30' },
    { id: 'drivers', label: 'Drivers (mm)', type: 'number', required: false, group: 'Áudio', placeholder: 'Ex: 50' },
    { id: 'impedancia', label: 'Impedância (Ohms)', type: 'number', required: false, group: 'Áudio', placeholder: 'Ex: 32' },
    { id: 'frequencia', label: 'Resposta de frequência', type: 'text', required: false, group: 'Áudio', placeholder: 'Ex: 20Hz - 20kHz' },
    { id: 'surround', label: 'Som', type: 'select', required: false, group: 'Áudio', options: ['Estéreo', '7.1 virtual', '7.1 real', 'Dolby Atmos', 'DTS Headphone:X'] },
    { id: 'anc', label: 'Cancelamento de ruído ativo (ANC)', type: 'checkbox', required: false, group: 'Áudio' },
    { id: 'microfone', label: 'Microfone', type: 'select', required: false, group: 'Microfone e conforto', options: ['Sem microfone', 'Fixo', 'Removível', 'Retrátil', 'Embutido'] },
    { id: 'almofadas', label: 'Almofadas', type: 'select', required: false, group: 'Microfone e conforto', options: ['Couro sintético', 'Tecido', 'Veludo', 'Espuma memory foam'] },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Microfone e conforto', options: LIGHTING },
  ],

  // ---------------------------------------------------------------------------
  'Coolers': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: Hyper 212, AK400, Water Cooler 240' },
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, group: 'Especificações', options: ['Air cooler torre', 'Air cooler low profile / top-down', 'Cooler box (original)', 'Water cooler AIO', 'Water cooler custom'] },
    { id: 'compatibilidade', label: 'Sockets compatíveis', type: 'multiselect', required: true, group: 'Especificações', options: ['Intel LGA 775', 'Intel LGA 115x', 'Intel LGA 1200', 'Intel LGA 1700 / 1851', 'Intel LGA 2011 / 2066', 'AMD AM2 / AM3 / AM3+ / FM', 'AMD AM4', 'AMD AM5', 'AMD TR4 / sTRX4'] },
    { id: 'radiador', label: 'Radiador', type: 'select', required: false, group: 'Especificações', options: ['120 mm', '140 mm', '240 mm', '280 mm', '360 mm', '420 mm', 'Não se aplica'] },
    { id: 'altura', label: 'Altura (mm)', type: 'number', required: false, group: 'Especificações', placeholder: 'Ex: 155' },
    { id: 'heatpipes', label: 'Heatpipes', type: 'number', required: false, group: 'Especificações', placeholder: 'Ex: 4' },
    { id: 'tdp', label: 'TDP suportado (W)', type: 'number', required: false, group: 'Especificações', placeholder: 'Ex: 180' },
    { id: 'fans', label: 'Quantidade de fans', type: 'number', required: false, group: 'Ventoinhas', placeholder: 'Ex: 1' },
    { id: 'tamanho', label: 'Tamanho dos fans', type: 'select', required: false, group: 'Ventoinhas', options: ['80 mm', '92 mm', '120 mm', '140 mm'] },
    { id: 'conector', label: 'Conector', type: 'select', required: false, group: 'Ventoinhas', options: ['3 pinos', '4 pinos PWM', 'Molex', 'USB'] },
    { id: 'rpm', label: 'RPM máximo', type: 'number', required: false, group: 'Ventoinhas', placeholder: 'Ex: 1800' },
    { id: 'ruido', label: 'Nível de ruído (dB)', type: 'number', required: false, group: 'Ventoinhas', placeholder: 'Ex: 26' },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Extras', options: LIGHTING },
    { id: 'display', label: 'Display na bomba (water cooler)', type: 'checkbox', required: false, group: 'Extras' },
    { id: 'pasta_termica', label: 'Acompanha pasta térmica', type: 'checkbox', required: false, group: 'Extras' },
  ],

  // ---------------------------------------------------------------------------
  'Ventoinhas': [
    { id: 'tamanho', label: 'Tamanho', type: 'select', required: true, group: 'Especificações', options: ['40 mm', '60 mm', '80 mm', '92 mm', '120 mm', '140 mm', '200 mm'] },
    { id: 'conexao', label: 'Conector', type: 'select', required: true, group: 'Especificações', options: ['3 pinos', '4 pinos PWM', 'Molex', 'USB', 'Proprietário (hub)'] },
    { id: 'quantidade', label: 'Quantidade de ventoinhas', type: 'number', required: true, group: 'Especificações', placeholder: 'Ex: 3' },
    { id: 'rpm', label: 'RPM máximo', type: 'number', required: false, group: 'Especificações', placeholder: 'Ex: 1800' },
    { id: 'rolamento', label: 'Rolamento', type: 'select', required: false, group: 'Especificações', options: ['Sleeve', 'Hidráulico', 'Fluid dynamic', 'Rifle', 'Esferas (ball bearing)'] },
    { id: 'iluminacao', label: 'Iluminação', type: 'select', required: false, group: 'Especificações', options: LIGHTING },
    { id: 'controlador', label: 'Acompanha controladora / hub', type: 'checkbox', required: false, group: 'Especificações' },
  ],

  // ---------------------------------------------------------------------------
  'PCs completos': [
    { id: 'formato', label: 'Formato', type: 'select', required: true, group: 'Geral', options: ['Torre', 'Mini PC', 'SFF (compacto)', 'All-in-one', 'Workstation', 'Servidor'] },
    { id: 'uso', label: 'Indicado para', type: 'multiselect', required: false, group: 'Geral', options: ['Escritório / estudo', 'Jogos', 'Edição de vídeo', 'Programação', 'Servidor / home lab'] },
    { id: 'processador', label: 'Processador', type: 'text', required: true, group: 'Processador e placa', placeholder: 'Ex: Core i5-4590, Ryzen 5 5600' },
    { id: 'processador_geracao', label: 'Geração do processador', type: 'select', required: false, group: 'Processador e placa', options: CPU_GENERATIONS },
    { id: 'placa_mae', label: 'Placa-mãe', type: 'text', required: false, group: 'Processador e placa', placeholder: 'Ex: H81M, B550M' },
    { id: 'cooler', label: 'Cooler', type: 'text', required: false, group: 'Processador e placa', placeholder: 'Ex: Cooler box, Water 240mm' },
    { id: 'ram', label: 'Memória RAM (GB)', type: 'number', required: true, group: 'Memória e armazenamento', placeholder: 'Ex: 8' },
    { id: 'ram_tipo', label: 'Tipo de memória', type: 'select', required: false, group: 'Memória e armazenamento', options: RAM_TYPES },
    { id: 'ram_configuracao', label: 'Configuração da memória', type: 'text', required: false, group: 'Memória e armazenamento', placeholder: 'Ex: 2x 4GB 1600MHz' },
    { id: 'armazenamento', label: 'Armazenamento principal', type: 'text', required: true, group: 'Memória e armazenamento', placeholder: 'Ex: SSD 128GB' },
    { id: 'armazenamento_extra', label: 'Armazenamento adicional', type: 'text', required: false, group: 'Memória e armazenamento', placeholder: 'Ex: HD 1TB' },
    { id: 'gpu', label: 'Placa de vídeo', type: 'text', required: false, group: 'Vídeo e energia', placeholder: 'Ex: Vídeo integrado, GTX 1650 4GB' },
    { id: 'fonte', label: 'Fonte', type: 'text', required: false, group: 'Vídeo e energia', placeholder: 'Ex: 500W real 80 Plus Bronze' },
    { id: 'gabinete', label: 'Gabinete', type: 'text', required: false, group: 'Vídeo e energia', placeholder: 'Ex: Hayom mini ITX' },
    { id: 'tensao', label: 'Tensão', type: 'select', required: false, group: 'Vídeo e energia', options: VOLTAGE },
    { id: 'wifi', label: 'Wi-Fi', type: 'checkbox', required: false, group: 'Conectividade e sistema' },
    { id: 'bluetooth', label: 'Bluetooth', type: 'checkbox', required: false, group: 'Conectividade e sistema' },
    { id: 'saidas_video', label: 'Saídas de vídeo', type: 'multiselect', required: false, group: 'Conectividade e sistema', options: ['VGA', 'DVI', 'HDMI', 'DisplayPort', 'USB-C'] },
    { id: 'sistema', label: 'Sistema operacional', type: 'select', required: false, group: 'Conectividade e sistema', options: OPERATING_SYSTEMS },
    { id: 'licenca', label: 'Licença do sistema', type: 'select', required: false, group: 'Conectividade e sistema', options: ['Original ativada', 'Não ativada', 'Não se aplica'] },
    { id: 'perifericos', label: 'Acompanha', type: 'multiselect', required: false, group: 'Conectividade e sistema', options: ['Monitor', 'Teclado', 'Mouse', 'Caixa de som', 'Webcam', 'Estabilizador / nobreak', 'Cabo de força'] },
  ],

  // ---------------------------------------------------------------------------
  'Webcams': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: C920, C270' },
    { id: 'resolucao', label: 'Resolução', type: 'select', required: true, group: 'Especificações', options: ['480p', '720p', '1080p', '1440p', '4K'] },
    { id: 'fps', label: 'Taxa de quadros', type: 'select', required: false, group: 'Especificações', options: ['15 fps', '30 fps', '60 fps', '90 fps'] },
    { id: 'foco', label: 'Foco', type: 'select', required: false, group: 'Especificações', options: ['Fixo', 'Automático', 'Manual'] },
    { id: 'campo_visao', label: 'Campo de visão (graus)', type: 'number', required: false, group: 'Especificações', placeholder: 'Ex: 78' },
    { id: 'microfone', label: 'Microfone', type: 'select', required: false, group: 'Especificações', options: ['Sem microfone', 'Mono', 'Estéreo'] },
    { id: 'conexao', label: 'Conexão', type: 'select', required: false, group: 'Especificações', options: ['USB-A', 'USB-C', 'Wireless'] },
    { id: 'montagem', label: 'Fixação', type: 'select', required: false, group: 'Especificações', options: ['Clip para monitor', 'Rosca para tripé', 'Clip + tripé'] },
    { id: 'recursos', label: 'Recursos', type: 'multiselect', required: false, group: 'Especificações', options: ['Tampa de privacidade', 'Luz de anel (ring light)', 'Correção de luz automática', 'Windows Hello'] },
  ],

  // ---------------------------------------------------------------------------
  'Redes e conectividade': [
    { id: 'tipo', label: 'Tipo de equipamento', type: 'select', required: true, group: 'Especificações', options: ['Roteador', 'Roteador mesh', 'Switch', 'Access Point', 'Repetidor', 'Modem', 'ONU / ONT (fibra)', 'Placa de rede PCIe', 'Placa Wi-Fi M.2', 'Adaptador Wi-Fi USB', 'Adaptador Ethernet USB', 'Powerline', 'Antena'] },
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: Archer C6, TL-SG108' },
    { id: 'padrao_wifi', label: 'Padrão Wi-Fi', type: 'select', required: false, group: 'Especificações', options: [...WIFI_STANDARDS.filter((option) => option !== 'Sem Wi-Fi'), 'Não se aplica'] },
    { id: 'bandas', label: 'Frequências', type: 'select', required: false, group: 'Especificações', options: ['2.4 GHz', 'Dual band (2.4 + 5 GHz)', 'Tri band', 'Não se aplica'] },
    { id: 'velocidade', label: 'Velocidade máxima', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: AC1200, 1 Gbps' },
    { id: 'portas_lan', label: 'Portas LAN', type: 'number', required: false, group: 'Portas', placeholder: 'Ex: 4' },
    { id: 'portas_wan', label: 'Portas WAN', type: 'number', required: false, group: 'Portas', placeholder: 'Ex: 1' },
    { id: 'velocidade_portas', label: 'Velocidade das portas', type: 'select', required: false, group: 'Portas', options: ['10/100 Mbps', 'Gigabit (1 Gbps)', '2.5 Gbps', '10 Gbps', 'SFP / SFP+'] },
    { id: 'antenas', label: 'Antenas', type: 'text', required: false, group: 'Portas', placeholder: 'Ex: 4 externas' },
    { id: 'recursos', label: 'Recursos', type: 'multiselect', required: false, group: 'Portas', options: ['PoE', 'Gerenciável', 'Porta USB', 'Mesh', 'VPN', 'Modo repetidor', 'IPv6'] },
    { id: 'operadora', label: 'Operadora / desbloqueio', type: 'text', required: false, group: 'Portas', placeholder: 'Ex: Desbloqueado, ex-Vivo' },
  ],

  // ---------------------------------------------------------------------------
  'Impressoras': [
    { id: 'modelo', label: 'Modelo', type: 'text', required: true, group: 'Especificações', placeholder: 'Ex: LaserJet M1212nf, EcoTank L3250' },
    { id: 'tecnologia', label: 'Tecnologia', type: 'select', required: true, group: 'Especificações', options: ['Jato de tinta (cartucho)', 'Tanque de tinta (EcoTank / InkTank)', 'Laser monocromática', 'Laser colorida', 'Matricial', 'Térmica', 'Sublimação', 'Impressora 3D'] },
    { id: 'funcoes', label: 'Funções', type: 'multiselect', required: true, group: 'Especificações', options: ['Impressão', 'Cópia', 'Digitalização', 'Fax'] },
    { id: 'cores', label: 'Impressão colorida', type: 'checkbox', required: false, group: 'Especificações' },
    { id: 'conexao', label: 'Conexões', type: 'multiselect', required: false, group: 'Especificações', options: ['USB', 'Wi-Fi', 'Wi-Fi Direct', 'Ethernet', 'Bluetooth'] },
    { id: 'papel', label: 'Tamanho de papel', type: 'multiselect', required: false, group: 'Papel e velocidade', options: ['A4', 'A3', 'Carta', 'Ofício', 'Foto 10x15', 'Etiqueta / bobina'] },
    { id: 'velocidade', label: 'Velocidade (páginas por minuto)', type: 'number', required: false, group: 'Papel e velocidade', placeholder: 'Ex: 18' },
    { id: 'duplex', label: 'Frente e verso automático', type: 'checkbox', required: false, group: 'Papel e velocidade' },
    { id: 'adf', label: 'Alimentador automático (ADF)', type: 'checkbox', required: false, group: 'Papel e velocidade' },
    { id: 'cartucho', label: 'Cartucho / toner utilizado', type: 'text', required: false, group: 'Consumíveis e uso', placeholder: 'Ex: HP 85A (CE285A)' },
    { id: 'nivel_tinta', label: 'Nível de tinta / toner', type: 'select', required: false, group: 'Consumíveis e uso', options: ['Cheio', 'Mais da metade', 'Menos da metade', 'Vazio', 'Sem cartucho / toner'] },
    { id: 'paginas', label: 'Páginas impressas (contador)', type: 'number', required: false, group: 'Consumíveis e uso', placeholder: 'Ex: 12000' },
    { id: 'tensao', label: 'Tensão', type: 'select', required: false, group: 'Consumíveis e uso', options: VOLTAGE },
  ],

  // ---------------------------------------------------------------------------
  'Acessórios': [
    { id: 'tipo', label: 'Tipo de acessório', type: 'text', required: true, group: 'Especificações', placeholder: 'Ex: Mousepad, Hub USB, Suporte' },
    { id: 'modelo', label: 'Modelo', type: 'text', required: false, group: 'Especificações' },
    { id: 'compatibilidade', label: 'Compatibilidade', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: Universal, notebooks até 15.6"' },
    { id: 'material', label: 'Material', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: Borracha, alumínio' },
    { id: 'dimensoes', label: 'Dimensões', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: 90 x 40 cm' },
    { id: 'cor', label: 'Cor', type: 'text', required: false, group: 'Especificações', placeholder: 'Ex: Preto' },
  ],
};

export function getCategoryFields(categoryName: string): CategoryField[] {
  // A marca já é informada no campo principal do anúncio. Não a repetimos
  // nas especificações da categoria.
  const normalizedCategory = categoryName === 'Computadores' ? 'PCs completos' : categoryName;
  const fields = (CATEGORY_FIELDS[normalizedCategory] || []).filter((field) => field.id !== 'marca');
  return [...fields, ...COMMON_FIELDS];
}

/** Agrupa os campos pela seção, mantendo a ordem em que aparecem. */
export function groupCategoryFields(fields: CategoryField[]): { group: string; fields: CategoryField[] }[] {
  const groups: { group: string; fields: CategoryField[] }[] = [];
  for (const field of fields) {
    const name = field.group || 'Especificações';
    let entry = groups.find((item) => item.group === name);
    if (!entry) {
      entry = { group: name, fields: [] };
      groups.push(entry);
    }
    entry.fields.push(field);
  }
  return groups;
}

/** Valor salvo no banco para um campo, a partir do valor usado no formulário. */
export function serializeSpecValue(field: CategoryField | undefined, value: unknown): string {
  if (Array.isArray(value)) return value.join(', ');
  if (field?.type === 'checkbox' || typeof value === 'boolean') return value === true || value === 'true' || value === 'Sim' ? 'Sim' : '';
  return String(value ?? '').trim();
}

/** Converte o valor vindo do banco no formato usado pelo formulário. */
export function parseSpecValue(field: CategoryField | undefined, value: unknown): unknown {
  const text = String(value ?? '');
  if (field?.type === 'checkbox') return text === 'true' || text === 'Sim';
  if (field?.type === 'multiselect') return text ? text.split(',').map((item) => item.trim()).filter(Boolean) : [];
  return text;
}

/** Texto amigável de uma especificação, para a página do anúncio. */
export function formatSpecValue(value: unknown): string {
  const text = String(value ?? '').trim();
  if (text === 'true') return 'Sim';
  if (text === 'false') return '';
  return text;
}
