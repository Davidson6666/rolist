import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Listing } from '../types';
import { formatPrice } from '../utils/format';
import Spinner from '../components/Spinner';

const STATUS_LABEL: Record<string, { label: string; classe: string }> = {
  ativo: { label: 'Ativo', classe: 'bg-moss-light text-moss' },
  pendente_aprovacao: { label: 'Em análise', classe: 'bg-amber-100 text-amber-700' },
  rejeitado: { label: 'Rejeitado', classe: 'bg-red-100 text-red-700' },
  vendido: { label: 'Vendido', classe: 'bg-paper text-muted' },
};

export default function MyListings() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .get<{ data: Listing[] }>('/listings/mine')
      .then((res) => setListings(res.data))
      .finally(() => setCarregando(false));
  }, [user]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-ink">Meus anúncios</h1>
        <Link
          to="/anunciar"
          className="rounded-lg bg-rust px-4 py-2 text-sm font-semibold text-white hover:bg-rust-dark"
        >
          + Anunciar
        </Link>
      </div>

      {carregando ? (
        <div className="flex min-h-[30vh] items-center justify-center text-muted">
          <Spinner className="h-6 w-6" />
        </div>
      ) : listings.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 text-center text-muted">
          <p className="font-medium text-ink">Você ainda não tem anúncios.</p>
          <p className="text-sm">Que tal publicar sua primeira peça?</p>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
          {listings.map((l) => {
            const status = STATUS_LABEL[l.status] || { label: l.status, classe: 'bg-paper text-muted' };
            return (
              <div key={l.id} className="flex items-center justify-between gap-4 p-4 hover:bg-paper">
                <Link to={`/anuncio/${l.id}`} className="min-w-0 flex-1">
                <div>
                  <p className="text-sm font-medium text-ink">{l.titulo}</p>
                  <p className="mt-1 font-mono text-sm text-muted">{formatPrice(l.preco)}</p>
                </div>
                </Link>
                <div className="flex shrink-0 items-center gap-3">
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${status.classe}`}>
                  {status.label}
                </span>
                  <Link
                    to={`/anuncio/${l.id}/editar`}
                    className="rounded-md border border-line px-3 py-1.5 text-xs font-semibold text-moss hover:bg-moss-light"
                  >
                    Editar
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
