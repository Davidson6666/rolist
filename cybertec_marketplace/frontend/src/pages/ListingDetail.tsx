import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import type { ListingDetail as ListingDetailType } from '../types';
import { formatPrice, formatCondicao, categoriaNome, marcaNome } from '../utils/format';
import { CATEGORIAS, MARCAS } from '../types';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [detalhe, setDetalhe] = useState<ListingDetailType | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fotoAtiva, setFotoAtiva] = useState(0);
  const [favorito, setFavorito] = useState(false);
  const [alterandoFavorito, setAlterandoFavorito] = useState(false);

  useEffect(() => {
    if (!id) return;
    setCarregando(true);
    api
      .get<ListingDetailType>(`/listings/${id}`)
      .then(setDetalhe)
      .catch(() => setErro('Esse anúncio não existe mais ou foi removido.'))
      .finally(() => setCarregando(false));
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;
    api
      .get<{ id: string }[]>('/favorites')
      .then((lista) => setFavorito(lista.some((l) => l.id === id)))
      .catch(() => {});
  }, [user, id]);

  async function alternarFavorito() {
    if (!user || !id || alterandoFavorito) return;
    setAlterandoFavorito(true);
    try {
      if (favorito) {
        await api.del(`/favorites/${id}`);
        setFavorito(false);
      } else {
        await api.post(`/favorites/${id}`);
        setFavorito(true);
      }
    } catch (err) {
      // silencioso — favoritar não é uma ação crítica pro fluxo
    } finally {
      setAlterandoFavorito(false);
    }
  }

  if (carregando) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (erro || !detalhe) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-ink">{erro}</p>
        <Link to="/" className="mt-3 inline-block text-sm font-medium text-moss hover:underline">
          Voltar pra home
        </Link>
      </div>
    );
  }

  const { listing, fotos, specs } = detalhe;
  const whats = import.meta.env.VITE_SUPPORT_WHATSAPP;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-paper">
            {fotos.length > 0 ? (
              <img
                src={fotos[fotoAtiva]}
                alt={listing.titulo}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted">
                Sem fotos
              </div>
            )}
          </div>
          {fotos.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {fotos.map((url, i) => (
                <button
                  key={url}
                  onClick={() => setFotoAtiva(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                    i === fotoAtiva ? 'border-moss' : 'border-transparent'
                  }`}
                >
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {listing.descricao && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-semibold text-ink">Descrição</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/80">
                {listing.descricao}
              </p>
            </div>
          )}

          {specs.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-semibold text-ink">Especificações</h2>
              <dl className="mt-2 divide-y divide-line rounded-lg border border-line">
                {specs.map((s, i) => (
                  <div key={i} className="flex justify-between px-4 py-2 text-sm">
                    <dt className="text-muted">{String((s as any).chave ?? '')}</dt>
                    <dd className="font-mono text-ink">{String((s as any).valor ?? '')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        <div>
          <div className="rounded-xl border border-line bg-surface p-5">
            <div className="flex items-start justify-between gap-3">
              {listing.destacado ? (
                <span className="inline-block rounded bg-rust px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-white">
                  Destaque
                </span>
              ) : (
                <span />
              )}
              {user && (
                <button
                  onClick={alternarFavorito}
                  disabled={alterandoFavorito}
                  aria-label={favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                  className={`flex h-8 w-8 items-center justify-center rounded-md border transition ${
                    favorito
                      ? 'border-rust bg-rust-light text-rust'
                      : 'border-line text-muted hover:border-ink/30 hover:text-ink'
                  }`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill={favorito ? 'currentColor' : 'none'}>
                    <path
                      d="M12 21s-7.5-4.6-10-9.1C.4 8.4 2 5 5.5 5c2 0 3.4 1.1 4.5 2.6C11.1 6.1 12.5 5 14.5 5 18 5 19.6 8.4 22 11.9 19.5 16.4 12 21 12 21z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}
            </div>
            <h1 className="mt-2 font-display text-xl font-bold text-ink">{listing.titulo}</h1>
            {listing.vendedor_nome && (
              <p className="mt-2 text-sm text-muted">
                Vendido por <span className="font-medium text-ink">{listing.vendedor_nome}</span>
              </p>
            )}
            <p className="mt-2 font-mono text-3xl font-bold text-ink">
              {formatPrice(listing.preco)}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-paper px-2.5 py-1 text-muted">
                {categoriaNome(CATEGORIAS, listing.categoria_id)}
              </span>
              <span className="rounded-full bg-paper px-2.5 py-1 text-muted">
                {marcaNome(MARCAS, listing.brand_id)}
              </span>
              {listing.condicao && (
                <span className="rounded-full bg-paper px-2.5 py-1 text-muted">
                  {formatCondicao(listing.condicao)}
                </span>
              )}
            </div>

            {listing.localizacao && (
              <p className="mt-4 text-sm text-muted">📍 {listing.localizacao}</p>
            )}

            {user?.id === listing.vendedor_id ? (
              <Link
                to={`/anuncio/${listing.id}/editar`}
                className="mt-5 flex w-full items-center justify-center rounded-lg bg-moss py-2.5 text-sm font-semibold text-white transition hover:bg-moss-dark"
              >
                Editar meu anúncio
              </Link>
            ) : (
            <a
              href={
                whats
                  ? `https://wa.me/${whats}?text=${encodeURIComponent(
                      `Olá! Tenho interesse no anúncio "${listing.titulo}" (${formatPrice(
                        listing.preco
                      )}) na Rolist Marketplace.`
                    )}`
                  : '#'
              }
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex w-full items-center justify-center rounded-lg bg-moss py-2.5 text-sm font-semibold text-white transition hover:bg-moss-dark"
            >
              Falar com o vendedor
            </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
