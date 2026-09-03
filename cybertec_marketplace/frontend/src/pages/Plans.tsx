import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { Plan } from '../types';
import { formatPrice } from '../utils/format';
import Spinner from '../components/Spinner';
import SectionDivider from '../components/SectionDivider';

export default function Plans() {
  const [planos, setPlanos] = useState<Plan[]>([]);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get<Plan[]>('/plans')
      .then(setPlanos)
      .finally(() => setCarregando(false));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-moss">Destaque seu anúncio</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-ink md:text-3xl">
          Venda mais rápido aparecendo na frente
        </h1>
        <p className="mt-2 text-sm text-muted">
          Anúncios em destaque ficam no topo da busca e da categoria pelo período escolhido.
        </p>
      </div>

      <SectionDivider />

      {carregando ? (
        <div className="flex min-h-[30vh] items-center justify-center text-muted">
          <Spinner className="h-6 w-6" />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {planos.map((plano, i) => (
            <div
              key={plano.id}
              className={`flex flex-col rounded-xl border p-6 ${
                i === 1 ? 'border-moss shadow-lg shadow-moss/10' : 'border-line'
              } bg-surface`}
            >
              {i === 1 && (
                <span className="mb-3 w-fit rounded-full bg-moss-light px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-moss">
                  Mais escolhido
                </span>
              )}
              <h2 className="font-display text-lg font-semibold text-ink">{plano.nome}</h2>
              <p className="mt-1 text-sm text-muted">Destaque por {plano.duracao_dias} dias</p>
              <p className="mt-4 font-mono text-3xl font-bold text-ink">
                {formatPrice(plano.preco_reais)}
              </p>
              <button
                onClick={() =>
                  navigate('/pagamento', {
                    state: { planoId: plano.id, nome: plano.nome, preco: plano.preco_reais },
                  })
                }
                className="mt-6 rounded-lg bg-ink py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85"
              >
                Escolher plano
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="mt-10 text-center text-xs text-muted">
        Pagamento via Pix. Depois de escolher o plano, você recebe a chave e confirma o pagamento
        direto com a gente.
      </p>
    </div>
  );
}
