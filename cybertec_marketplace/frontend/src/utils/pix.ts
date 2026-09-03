// Gera o payload "Pix Copia e Cola" (padrão EMV do Banco Central) só com
// texto — sem dependências e sem passar por nenhum gateway de pagamento.
// A confirmação em si é manual: o vendedor paga e manda o comprovante.

function tlv(id: string, value: string): string {
  const length = value.length.toString().padStart(2, '0');
  return `${id}${length}${value}`;
}

function normalizar(texto: string, tamanhoMax: number): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .toUpperCase()
    .slice(0, tamanhoMax);
}

function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

interface PixOptions {
  chave: string;
  nomeRecebedor: string;
  cidade: string;
  valor?: number;
  txid?: string;
  descricao?: string;
}

export function gerarPixCopiaECola({
  chave,
  nomeRecebedor,
  cidade,
  valor,
  txid = 'ROLIST',
  descricao,
}: PixOptions): string {
  const merchantAccount = [
    tlv('00', 'br.gov.bcb.pix'),
    tlv('01', chave),
    descricao ? tlv('02', normalizar(descricao, 40)) : '',
  ].join('');

  const partes = [
    tlv('00', '01'), // payload format indicator
    tlv('26', merchantAccount), // merchant account information (Pix)
    tlv('52', '0000'), // merchant category code
    tlv('53', '986'), // moeda: BRL
    valor ? tlv('54', valor.toFixed(2)) : '',
    tlv('58', 'BR'),
    tlv('59', normalizar(nomeRecebedor, 25) || 'ROLIST MARKETPLACE'),
    tlv('60', normalizar(cidade, 15) || 'SAO PAULO'),
    tlv('62', tlv('05', normalizar(txid, 25) || '***')),
  ].join('');

  const semCrc = `${partes}6304`;
  return `${semCrc}${crc16(semCrc)}`;
}

export function qrCodeUrl(payload: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data=${encodeURIComponent(
    payload
  )}`;
}
