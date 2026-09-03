import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [busca, setBusca] = useState(params.get('busca') || '');
  const [menuAberto, setMenuAberto] = useState(false);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams();
    if (busca.trim()) next.set('busca', busca.trim());
    navigate(`/?${next.toString()}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3.5">
        <Link to="/" className="flex shrink-0 items-baseline gap-1.5">
          <span className="font-display text-xl font-semibold tracking-tight text-ink">
            Rolist
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.15em] text-muted sm:inline">
            marketplace
          </span>
        </Link>

        <form onSubmit={handleSearch} className="hidden flex-1 md:block">
          <div className="flex items-center overflow-hidden rounded-md border border-line bg-surface focus-within:border-moss">
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              type="search"
              placeholder="Busque por placa de vídeo, SSD, processador..."
              className="w-full bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="border-l border-line px-4 py-2.5 text-sm font-medium text-moss hover:bg-moss-light"
            >
              Buscar
            </button>
          </div>
        </form>

        <div className="hidden items-center gap-5 md:flex">
          {user ? (
            <>
              <Link to="/meus-anuncios" className="text-sm font-medium text-ink/70 hover:text-ink">
                Meus anúncios
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="text-sm font-medium text-muted hover:text-ink"
              >
                Sair
              </button>
              <Link
                to="/anunciar"
                className="rounded-md bg-rust px-4 py-2 text-sm font-semibold text-white transition hover:bg-rust-dark"
              >
                Anunciar
              </Link>
            </>
          ) : (
            <>
              <Link to="/entrar" className="text-sm font-medium text-ink/70 hover:text-ink">
                Entrar
              </Link>
              <Link
                to="/criar-conta"
                className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink/85"
              >
                Criar conta
              </Link>
            </>
          )}
        </div>

        <button
          className="ml-auto text-ink md:hidden"
          onClick={() => setMenuAberto((v) => !v)}
          aria-label="Abrir menu"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 6h16M4 12h16M4 18h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSearch} className="px-4 pb-3 md:hidden">
        <div className="flex items-center overflow-hidden rounded-md border border-line bg-surface">
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            type="search"
            placeholder="O que você procura?"
            className="w-full bg-transparent px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <button type="submit" className="px-4 py-2.5 text-sm font-medium text-moss">
            Ir
          </button>
        </div>
      </form>

      {menuAberto && (
        <div className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden">
          {user ? (
            <>
              <Link to="/anunciar" className="py-2 text-sm font-semibold text-rust">
                Anunciar
              </Link>
              <Link to="/meus-anuncios" className="py-2 text-sm text-ink/80">
                Meus anúncios
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="py-2 text-left text-sm text-muted"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link to="/entrar" className="py-2 text-sm text-ink/80">
                Entrar
              </Link>
              <Link to="/criar-conta" className="py-2 text-sm font-semibold text-moss">
                Criar conta
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
