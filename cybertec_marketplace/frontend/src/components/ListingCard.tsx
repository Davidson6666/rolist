import { Link } from 'react-router-dom';
import type { Listing } from '../types';
import { formatPrice, formatCondicao, marcaNome } from '../utils/format';
import { MARCAS } from '../types';

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      to={`/anuncio/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
        {listing.foto_principal ? (
          <img src={listing.foto_principal} alt={listing.titulo} className="h-full w-full object-contain" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M3 15l4-4 4 4 5-6 5 6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
        )}
        {listing.destacado && (
          <span className="absolute left-2 top-2 rounded bg-gold px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-white">
            Destaque
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="line-clamp-2 text-sm font-medium text-ink group-hover:text-moss">
          {listing.titulo}
        </p>
        <p className="font-mono text-base font-bold text-ink">{formatPrice(listing.preco)}</p>
        {listing.vendedor_nome && (
          <p className="truncate text-xs text-muted">Vendido por {listing.vendedor_nome}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-1 text-xs text-muted">
          <span>{marcaNome(MARCAS, listing.brand_id)}</span>
          {listing.condicao && (
            <span className="rounded-full bg-paper px-2 py-0.5">{formatCondicao(listing.condicao)}</span>
          )}
        </div>
        {listing.localizacao && (
          <p className="truncate text-xs text-muted">{listing.localizacao}</p>
        )}
      </div>
    </Link>
  );
}
