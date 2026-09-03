import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import type { Listing } from '../types';
import ListingCard from '../components/ListingCard';
import CategoryChips from '../components/CategoryChips';
import SectionDivider from '../components/SectionDivider';
import Spinner from '../components/Spinner';

interface ListingsResponse {
  data: Listing[];
  page: number;
  total: number;
}

export default function Home() {
  const [params, setParams] = useSearchParams();
  const categoriaId = params.get('categoria_id');
  const busca = params.get('busca') || '';

  const [listings, setListings] = useState<Listing[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro(null);

    const query = new URLSearchParams();
    if (categoriaId) query.set('categoria_id', categoriaId);

    api
      .get<ListingsResponse>(`/listings?${query.toString()}`)
      .then((res) => {
        if (!ativo) return;
        const filtrados = busca
          ? res.data.filter((l) => l.titulo.toLowerCase().includes(busca.toLowerCase()))
          : res.data;
        setListings(filtrados);
      })
      .catch(() => ativo && setErro('Não deu pra carregar os anúncios agora.'))
      .finally(() => ativo && setCarregando(false));

    return () => {
      ativo = false;
    };
  }, [categoriaId, busca]);

  function handleCategoria(id?: number) {
    const next = new URLSearchParams(params);
    if (id) next.set('categoria_id', String(id));
    else next.delete('categoria_id');
    setParams(next);
  }

  return (
    <div>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-rust">
              Peças com procedência
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.1] text-ink md:text-5xl">
              Hardware de quem entende, pra quem constrói.
            </h1>
            <p className="mt-4 max-w-lg text-base text-muted">
              GPUs, processadores, memórias e periféricos anunciados por outros
              entusiastas — novos, seminovos ou pra tirar peça.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <div className="-mt-6 mb-6 rounded-lg border border-line bg-surface p-3 shadow-sm">
          <CategoryChips
            ativa={categoriaId ? Number(categoriaId) : undefined}
            onSelect={handleCategoria}
          />
        </div>

        {busca && (
          <p className="mb-4 text-sm text-muted">
            Resultados para <span className="font-medium text-ink">&ldquo;{busca}&rdquo;</span>
          </p>
        )}

        {carregando ? (
          <div className="flex min-h-[30vh] items-center justify-center text-muted">
            <Spinner className="h-6 w-6" />
          </div>
        ) : erro ? (
          <p className="rounded-lg bg-rust-light px-4 py-3 text-sm text-rust-dark">{erro}</p>
        ) : listings.length === 0 ? (
          <div className="flex min-h-[30vh] flex-col items-center justify-center gap-2 text-center text-muted">
            <p className="font-medium text-ink">Nenhum anúncio por aqui ainda.</p>
            <p className="text-sm">Seja o primeiro a anunciar nessa categoria.</p>
          </div>
        ) : (
          <>
            <SectionDivider label={`${listings.length} anúncios ativos`} />
            <div className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {listings.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
