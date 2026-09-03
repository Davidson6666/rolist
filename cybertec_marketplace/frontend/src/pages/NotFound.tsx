import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm text-moss">404</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-ink">Página não encontrada</h1>
      <Link to="/" className="mt-4 text-sm font-medium text-moss hover:underline">
        Voltar pra home
      </Link>
    </div>
  );
}
