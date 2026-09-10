export type FieldType = 'text' | 'number' | 'select' | 'textarea' | 'checkbox';

export interface CategoryField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  hint?: string;
}

export interface CategoryConfig {
  id: number;
  nome: string;
  fields: CategoryField[];
}

export const CATEGORY_FIELDS: Record<string, CategoryField[]> = {
  // Notebooks
  'Notebooks': [
    { id: 'modelo', label: 'Modelo do Notebook', type: 'text', required: true, placeholder: 'Ex: Dell Inspiron 15 3000' },
    { id: 'processador', label: 'Processador', type: 'select', required: true, options: ['Intel i3', 'Intel i5', 'Intel i7', 'Intel i9', 'AMD Ryzen 3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9'] },
    { id: 'ram', label: 'RAM (GB)', type: 'number', required: true, placeholder: '8' },
    { id: 'storage', label: 'Armazenamento', type: 'select', required: true, options: ['128GB SSD', '256GB SSD', '512GB SSD', '1TB SSD', '256GB HDD', '512GB HDD', '1TB HDD', 'Híbrido (SSD+HDD)'] },
    { id: 'gpu', label: 'Placa de Vídeo', type: 'select', required: true, options: ['Intel Integrada', 'AMD Radeon', 'NVIDIA GeForce GTX', 'NVIDIA GeForce RTX', 'NVIDIA GeForce MX', 'Outra'] },
    { id: 'tela', label: 'Tamanho da Tela (polegadas)', type: 'select', required: true, options: ['13"', '14"', '15"', '15.6"', '17"', '17.3"'] },
    { id: 'resolucao', label: 'Resolução', type: 'select', required: true, options: ['720p (HD)', '1080p (Full HD)', '1440p (QHD)', '4K (UHD)'] },
    { id: 'bateria', label: 'Tempo de Bateria (horas)', type: 'number', required: false, placeholder: '8' },
    { id: 'peso', label: 'Peso (kg)', type: 'number', required: false, placeholder: '1.8' },
  ],

  // Placas de Vídeo
  'Placas de vídeo': [
    { id: 'marca', label: 'Marca', type: 'select', required: true, options: ['NVIDIA', 'AMD', 'Intel'] },
    { id: 'modelo', label: 'Modelo Específico', type: 'text', required: true, placeholder: 'Ex: RTX 4070 Super' },
    { id: 'memoria', label: 'Memória VRAM (GB)', type: 'select', required: true, options: ['2GB', '3GB', '4GB', '6GB', '8GB', '10GB', '12GB', '16GB', '24GB'] },
    { id: 'interface', label: 'Interface', type: 'select', required: true, options: ['PCIe 3.0', 'PCIe 4.0', 'PCIe 5.0'] },
    { id: 'consumo', label: 'Consumo de Potência (W)', type: 'number', required: false, placeholder: '320' },
    { id: 'conectores', label: 'Conectores de Energia', type: 'text', required: false, placeholder: 'Ex: 2x 8-pin' },
  ],

  // Monitores
  'Monitores': [
    { id: 'tamanho', label: 'Tamanho (polegadas)', type: 'select', required: true, options: ['21.5"', '23"', '24"', '27"', '30"', '32"', '34"', '38"'] },
    { id: 'resolucao', label: 'Resolução', type: 'select', required: true, options: ['1080p (Full HD)', '1440p (QHD)', '4K (UHD)', '5K', 'Ultrawide'] },
    { id: 'painel', label: 'Tipo de Painel', type: 'select', required: true, options: ['IPS', 'VA', 'TN', 'OLED', 'Mini-LED'] },
    { id: 'refreshRate', label: 'Taxa de Refresh (Hz)', type: 'select', required: true, options: ['60Hz', '75Hz', '120Hz', '144Hz', '165Hz', '180Hz', '240Hz', '360Hz'] },
    { id: 'tempoResposta', label: 'Tempo de Resposta (ms)', type: 'number', required: false, placeholder: '1' },
    { id: 'coresecador', label: 'Suporte de Cores', type: 'select', required: false, options: ['HDR10', 'HDR400', 'HDR1000', 'DisplayHDR'] },
    { id: 'conectores', label: 'Conectores Principais', type: 'text', required: false, placeholder: 'Ex: HDMI, DisplayPort, USB-C' },
  ],

  // Memória RAM
  'Memória RAM': [
    { id: 'capacidade', label: 'Capacidade (GB)', type: 'select', required: true, options: ['4GB', '8GB', '16GB', '32GB', '64GB', '128GB'] },
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, options: ['DDR3', 'DDR4', 'DDR5'] },
    { id: 'velocidade', label: 'Velocidade (MHz)', type: 'select', required: true, options: ['2133', '2400', '2666', '3000', '3200', '3600', '4000', '4800', '6000'] },
    { id: 'marca', label: 'Marca', type: 'select', required: true, options: ['Corsair', 'Kingston', 'G.Skill', 'Crucial', 'HyperX', 'Patriot', 'ADATA'] },
    { id: 'modulos', label: 'Quantidade de Módulos', type: 'select', required: false, options: ['1x', '2x', '4x', '8x'] },
  ],

  // Processadores
  'Processadores': [
    { id: 'marca', label: 'Marca', type: 'select', required: true, options: ['Intel', 'AMD'] },
    { id: 'modelo', label: 'Modelo', type: 'select', required: true, options: ['Intel Celeron', 'Intel Pentium', 'Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Athlon', 'AMD Ryzen 3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'AMD Threadripper', 'Intel Xeon', 'Outro'] },
    { id: 'nucleos', label: 'Núcleos (cores)', type: 'number', required: true, placeholder: '8' },
    { id: 'threads', label: 'Threads', type: 'number', required: true, placeholder: '16' },
    { id: 'frequencia', label: 'Frequência Base (GHz)', type: 'number', required: false, placeholder: '3.4' },
    { id: 'turbo', label: 'Frequência Boost (GHz)', type: 'number', required: false, placeholder: '5.4' },
    { id: 'tdp', label: 'TDP (W)', type: 'number', required: false, placeholder: '125' },
    { id: 'socket', label: 'Socket/Encaixe', type: 'text', required: false, placeholder: 'Ex: LGA1700' },
  ],

  // Cabos
  'Cabos': [
    { id: 'tipo', label: 'Tipo de Cabo', type: 'select', required: true, options: ['Ethernet RJ45', 'HDMI', 'DisplayPort', 'USB-A', 'USB-C', 'Thunderbolt', 'Coaxial', 'Óptico', 'Áudio 3.5mm', 'Eletricidade', 'Outro'] },
    { id: 'tamanho', label: 'Comprimento (metros)', type: 'number', required: true, placeholder: '2' },
    { id: 'cor', label: 'Cor', type: 'text', required: true, placeholder: 'Ex: Preto' },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Multilaser' },
    { id: 'velocidade', label: 'Velocidade/Categoria (se aplicável)', type: 'text', required: false, placeholder: 'Ex: Cat 6, Cat 6a, Cat 7' },
  ],

  // Teclados
  'Teclados': [
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, options: ['Mecânico', 'Membrana', 'Chiclet', 'Óptico'] },
    { id: 'conexao', label: 'Conexão', type: 'select', required: true, options: ['Com Fio (USB)', 'Wireless (2.4GHz)', 'Bluetooth'] },
    { id: 'layout', label: 'Layout', type: 'select', required: true, options: ['ABNT2', 'QWERTY US', 'ISO'] },
    { id: 'rgb', label: 'Iluminação RGB', type: 'checkbox', required: false },
    { id: 'switch', label: 'Tipo de Switch (se mecânico)', type: 'text', required: false, placeholder: 'Ex: Cherry MX Brown' },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Corsair' },
  ],

  // Mouses
  'Mouses': [
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, options: ['Óptico', 'Laser', 'Trackball'] },
    { id: 'conexao', label: 'Conexão', type: 'select', required: true, options: ['Com Fio (USB)', 'Wireless (2.4GHz)', 'Bluetooth'] },
    { id: 'dpi', label: 'DPI Máximo', type: 'select', required: false, options: ['800', '1600', '3200', '6400', '12800', '16000', '25600'] },
    { id: 'botoes', label: 'Quantidade de Botões', type: 'number', required: false, placeholder: '7' },
    { id: 'rgb', label: 'Iluminação RGB', type: 'checkbox', required: false },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Logitech' },
  ],

  // Headsets
  'Headsets': [
    { id: 'conexao', label: 'Conexão', type: 'select', required: true, options: ['Com Fio (Jack 3.5mm)', 'Com Fio (USB)', 'Wireless (2.4GHz)', 'Bluetooth'] },
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, options: ['Over-ear', 'On-ear', 'In-ear', 'Gaming'] },
    { id: 'impedancia', label: 'Impedância (Ohms)', type: 'number', required: false, placeholder: '32' },
    { id: 'frequencia', label: 'Resposta de Frequência', type: 'text', required: false, placeholder: '20Hz-20kHz' },
    { id: 'microfone', label: 'Tem Microfone', type: 'checkbox', required: false },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: HyperX' },
  ],

  // Coolers
  'Coolers': [
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, options: ['Ar', 'Líquido (All-in-One)', 'Líquido (Custom)'] },
    { id: 'compatibilidade', label: 'Compatibilidade', type: 'select', required: true, options: ['Intel LGA1700', 'Intel LGA1200', 'AMD AM5', 'AMD AM4'] },
    { id: 'tamanho', label: 'Tamanho (mm)', type: 'text', required: false, placeholder: 'Ex: 120mm, 240mm' },
    { id: 'rpm', label: 'RPM Máximo', type: 'number', required: false, placeholder: '3000' },
    { id: 'ruido', label: 'Nível de Ruído (dB)', type: 'number', required: false, placeholder: '25' },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Noctua' },
  ],

  // Ventoinhas (fans)
  'Ventoinhas': [
    { id: 'tamanho', label: 'Tamanho (mm)', type: 'select', required: true, options: ['80 mm', '92 mm', '120 mm', '140 mm', '200 mm'] },
    { id: 'conexao', label: 'Conector', type: 'select', required: true, options: ['3-pin', '4-pin PWM', 'Molex', 'USB'] },
    { id: 'quantidade', label: 'Quantidade de ventoinhas', type: 'number', required: true, placeholder: 'Ex: 3' },
    { id: 'rgb', label: 'Iluminação RGB/ARGB', type: 'checkbox', required: false },
    { id: 'rpm', label: 'RPM máximo', type: 'number', required: false, placeholder: 'Ex: 1800' },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Cooler Master' },
  ],

  // Gabinetes
  'Gabinetes': [
    { id: 'formato', label: 'Formato', type: 'select', required: true, options: ['Mini Tower', 'Mid Tower', 'Full Tower', 'Mini-ITX', 'Open Frame'] },
    { id: 'placa_mae', label: 'Compatibilidade de placa-mãe', type: 'select', required: true, options: ['Mini-ITX', 'Micro-ATX', 'ATX', 'E-ATX'] },
    { id: 'gpu_max', label: 'GPU máxima (mm)', type: 'number', required: false, placeholder: 'Ex: 400' },
    { id: 'cooler_max', label: 'Cooler máximo (mm)', type: 'number', required: false, placeholder: 'Ex: 165' },
    { id: 'radiador', label: 'Radiador suportado', type: 'select', required: false, options: ['120 mm', '240 mm', '280 mm', '360 mm', 'Não suporta'] },
    { id: 'fans_inclusos', label: 'Fans inclusos', type: 'number', required: false, placeholder: 'Ex: 3' },
    { id: 'cor', label: 'Cor', type: 'text', required: false, placeholder: 'Ex: Preto' },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Cooler Master' },
  ],

  // Fontes
  'Fontes': [
    { id: 'potencia', label: 'Potência (W)', type: 'select', required: true, options: ['400W', '450W', '500W', '550W', '600W', '650W', '700W', '750W', '850W', '1000W', '1200W'] },
    { id: 'certificacao', label: 'Certificação', type: 'select', required: false, options: ['80 Plus White', '80 Plus Bronze', '80 Plus Gold', '80 Plus Platinum', '80 Plus Titanium', 'Sem certificação'] },
    { id: 'modularidade', label: 'Modularidade', type: 'select', required: true, options: ['Não modular', 'Semi-modular', 'Modular'] },
    { id: 'formato', label: 'Formato', type: 'select', required: false, options: ['ATX', 'SFX', 'SFX-L', 'TFX'] },
    { id: 'conector_gpu', label: 'Conectores para GPU', type: 'text', required: false, placeholder: 'Ex: 2x PCIe 8-pin' },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Corsair' },
  ],

  // Placas-mãe
  'Placas-mãe': [
    { id: 'socket', label: 'Socket', type: 'select', required: true, options: ['LGA 1700', 'LGA 1200', 'AM5', 'AM4', 'LGA 1151', 'Outro'] },
    { id: 'chipset', label: 'Chipset', type: 'text', required: true, placeholder: 'Ex: B650, Z790' },
    { id: 'formato', label: 'Formato', type: 'select', required: true, options: ['Mini-ITX', 'Micro-ATX', 'ATX', 'E-ATX'] },
    { id: 'memoria', label: 'Tipo de memória', type: 'select', required: false, options: ['DDR4', 'DDR5'] },
    { id: 'slots_ram', label: 'Slots de RAM', type: 'select', required: false, options: ['2', '4', '8'] },
    { id: 'wifi', label: 'Wi-Fi integrado', type: 'checkbox', required: false },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: ASUS' },
  ],

  // Armazenamento
  'SSDs e HDDs': [
    { id: 'tipo', label: 'Tipo', type: 'select', required: true, options: ['SSD SATA', 'SSD NVMe', 'HDD', 'SSHD', 'Cartão de memória'] },
    { id: 'capacidade', label: 'Capacidade', type: 'select', required: true, options: ['120GB', '240GB', '256GB', '320GB', '480GB', '500GB', '512GB', '1TB', '2TB', '4TB', '8TB'] },
    { id: 'interface', label: 'Interface', type: 'select', required: false, options: ['SATA III', 'M.2 SATA', 'M.2 NVMe PCIe 3.0', 'M.2 NVMe PCIe 4.0', 'USB'] },
    { id: 'formato', label: 'Formato físico', type: 'select', required: false, options: ['2.5 polegadas', '3.5 polegadas', 'M.2 2280', 'Externo'] },
    { id: 'leitura', label: 'Leitura (MB/s)', type: 'number', required: false, placeholder: 'Ex: 3500' },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Kingston' },
  ],

  // Computadores montados
  'PCs completos': [
    { id: 'processador', label: 'Processador', type: 'text', required: true, placeholder: 'Ex: Ryzen 5 5600' },
    { id: 'gpu', label: 'Placa de vídeo', type: 'text', required: false, placeholder: 'Ex: RTX 4060' },
    { id: 'ram', label: 'RAM (GB)', type: 'number', required: true, placeholder: 'Ex: 16' },
    { id: 'armazenamento', label: 'Armazenamento', type: 'text', required: true, placeholder: 'Ex: SSD NVMe 1TB' },
    { id: 'placa_mae', label: 'Placa-mãe', type: 'text', required: false, placeholder: 'Ex: B550M' },
    { id: 'fonte', label: 'Fonte', type: 'text', required: false, placeholder: 'Ex: 650W 80 Plus Bronze' },
    { id: 'sistema', label: 'Sistema operacional', type: 'select', required: false, options: ['Windows 11', 'Windows 10', 'Linux', 'Sem sistema operacional'] },
  ],

  // Webcams e câmeras para computador
  'Webcams': [
    { id: 'resolucao', label: 'Resolução', type: 'select', required: true, options: ['720p', '1080p', '1440p', '4K'] },
    { id: 'fps', label: 'Taxa de quadros', type: 'select', required: false, options: ['30 fps', '60 fps'] },
    { id: 'microfone', label: 'Microfone integrado', type: 'checkbox', required: false },
    { id: 'conexao', label: 'Conexão', type: 'select', required: false, options: ['USB-A', 'USB-C', 'Wireless'] },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Logitech' },
  ],

  // Rede
  'Redes e conectividade': [
    { id: 'tipo', label: 'Tipo de equipamento', type: 'select', required: true, options: ['Roteador', 'Switch', 'Access Point', 'Placa de rede', 'Repetidor', 'Modem', 'Adaptador Wi-Fi'] },
    { id: 'padrao_wifi', label: 'Padrão Wi-Fi', type: 'select', required: false, options: ['Wi-Fi 4', 'Wi-Fi 5', 'Wi-Fi 6', 'Wi-Fi 6E', 'Wi-Fi 7', 'Não se aplica'] },
    { id: 'portas', label: 'Portas', type: 'text', required: false, placeholder: 'Ex: 4x Gigabit LAN' },
    { id: 'velocidade', label: 'Velocidade máxima', type: 'text', required: false, placeholder: 'Ex: 1 Gbps' },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: TP-Link' },
  ],

  // Impressoras
  'Impressoras': [
    { id: 'tecnologia', label: 'Tecnologia', type: 'select', required: true, options: ['Jato de tinta', 'Laser', 'Térmica', 'Sublimação'] },
    { id: 'cores', label: 'Impressão colorida', type: 'checkbox', required: false },
    { id: 'funcoes', label: 'Funções', type: 'text', required: false, placeholder: 'Ex: Imprime, copia e digitaliza' },
    { id: 'conexao', label: 'Conexão', type: 'select', required: false, options: ['USB', 'Wi-Fi', 'Ethernet', 'Bluetooth'] },
    { id: 'marca', label: 'Marca', type: 'text', required: false, placeholder: 'Ex: Epson' },
  ],

  // Acessórios (genérico)
  'Acessórios': [
    { id: 'tipo', label: 'Tipo de Acessório', type: 'text', required: true, placeholder: 'Ex: Mousepad, Hub USB, Suporte' },
    { id: 'compatibilidade', label: 'Compatibilidade', type: 'text', required: false, placeholder: 'Ex: Universal' },
    { id: 'marca', label: 'Marca', type: 'text', required: false },
    { id: 'material', label: 'Material', type: 'text', required: false, placeholder: 'Ex: Borracha, Alumínio' },
  ],
};

export function getCategoryFields(categoryName: string): CategoryField[] {
  // A marca já é informada no campo principal do anúncio. Não a repetimos
  // nas especificações da categoria.
  const normalizedCategory = categoryName === 'Computadores' ? 'PCs completos' : categoryName;
  return (CATEGORY_FIELDS[normalizedCategory] || []).filter((field) => field.id !== 'marca');
}
