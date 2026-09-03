import { CATEGORIAS } from '../types';

interface Props {
  ativa?: number;
  onSelect: (id?: number) => void;
}

export default function CategoryChips({ ativa, onSelect }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button
        onClick={() => onSelect(undefined)}
        className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
          !ativa
            ? 'border-moss bg-moss-light text-moss-dark'
            : 'border-line bg-surface text-muted hover:border-ink/20'
        }`}
      >
        Tudo
      </button>
      {CATEGORIAS.map((c) => (
        <button
          key={c.id}
          onClick={() => onSelect(c.id)}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
            ativa === c.id
              ? 'border-moss bg-moss-light text-moss-dark'
              : 'border-line bg-surface text-muted hover:border-ink/20'
          }`}
        >
          {c.nome}
        </button>
      ))}
    </div>
  );
}
