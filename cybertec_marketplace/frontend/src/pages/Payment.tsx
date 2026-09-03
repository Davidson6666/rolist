import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils/format';
import { gerarPixCopiaECola, qrCodeUrl } from '../utils/pix';
import { useAuth } from '../context/AuthContext';

interface LocationState {
  planoId?: number;
  nome?: string;
  preco?: number | string;
}

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const state = (location.state as LocationState) || {};
  const [copiado, setCopiado] = useState(false);
  const [confirmado, setConfirmado] = useState(false);

  const chave = import.meta.env.VITE_PIX_KEY || '';
  const recebedor = import.meta.env.VITE_PIX_RECEIVER_NAME || 'Rolist Marketplace';
  const cidade = import.meta.env.VITE_PIX_CITY || 'SAO PAULO';
  const whats = import.meta.env.VITE_SUPPORT_WHATSAPP;

  const valor = state.preco ? Number(state.preco) : undefined;

  const payload = useMemo(
    () =>
      gerarPixCopiaECola({
        chave,
        nomeRecebedor: recebedor,
        cidade,
        valor,
        txid: `PLANO${state.planoId ?? ''}`,
        descricao: state.nome,
      }),
    [chave, recebedor, cidade, valor, state.planoId, state.nome]
  );

  if (!state.planoId) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-ink">Escolha um plano antes de ir pro pagamento.</p>
        <Link to="/planos" className="mt-3 inline-block text-sm font-medium text-moss hover:underline">
          Ver planos de destaque
        </Link>
      </div>
    );
  }

  async function copiarChave() {
    await navigator.clipboard.writeText(payload);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  if (confirmado) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-moss-light text-moss">
          ✓
        </span>
        <h1 className="font-display text-xl font-bold text-ink">Comprovante enviado</h1>
        <p className="mt-2 text-sm text-muted">
          Assim que confirmarmos o pagamento, o destaque é aplicado no seu anúncio. Isso
          normalmente leva pouco tempo.
        </p>
        <Link to="/meus-anuncios" className="mt-6 text-sm font-medium text-moss hover:underline">
          Ir pros meus anúncios
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <button onClick={() => navigate(-1)} className="text-sm text-muted hover:text-ink">
        ← Voltar
      </button>

      <h1 className="mt-3 font-display text-2xl font-bold text-ink">Pagamento via Pix</h1>
      <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-surface p-4">
        <div>
          <p className="text-sm font-medium text-ink">{state.nome}</p>
          <p className="text-xs text-muted">Destaque de anúncio</p>
        </div>
        <p className="font-mono text-xl font-bold text-ink">
          {valor !== undefined ? formatPrice(valor) : '—'}
        </p>
      </div>

      <div className="mt-6 flex flex-col items-center rounded-xl border border-line bg-surface p-6">
        <img
          src={qrCodeUrl(payload)}
          alt="QR Code Pix"
          width={220}
          height={220}
          className="rounded-lg"
        />
        <p className="mt-3 text-center text-xs text-muted">
          Escaneie com o app do seu banco ou copie o código abaixo
        </p>

        <button
          onClick={copiarChave}
          className="mt-4 w-full rounded-lg border border-line bg-paper px-4 py-3 text-left font-mono text-xs text-ink"
        >
          <span className="line-clamp-2 break-all">{payload}</span>
        </button>
        <button
          onClick={copiarChave}
          className="mt-2 w-full rounded-lg bg-moss py-2.5 text-sm font-semibold text-white transition hover:bg-moss-dark"
        >
          {copiado ? 'Copiado!' : 'Copiar código Pix'}
        </button>
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-line p-4 text-sm text-muted">
        <p className="font-medium text-ink">Depois de pagar</p>
        <p className="mt-1">
          Envie o comprovante pelo WhatsApp pra gente confirmar mais rápido, ou clique em
          &ldquo;já paguei&rdquo; abaixo.
        </p>
        {whats && (
          <a
            href={`https://wa.me/${whats}?text=${encodeURIComponent(
              `Olá! Acabei de pagar o plano "${state.nome}" (${
                valor !== undefined ? formatPrice(valor) : ''
              }) via Pix. Segue o comprovante. Usuário: ${user?.email ?? ''}`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm font-medium text-moss hover:underline"
          >
            Enviar comprovante no WhatsApp →
          </a>
        )}
      </div>

      <button
        onClick={() => setConfirmado(true)}
        className="mt-4 w-full rounded-lg bg-ink py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85"
      >
        Já paguei
      </button>
    </div>
  );
}
