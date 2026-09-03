export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <span className="font-display text-base font-semibold text-ink">Rolist</span>
          <p>Compre e venda hardware direto com quem entende.</p>
          <p className="font-mono text-xs">&copy; {new Date().getFullYear()} Rolist Marketplace</p>
        </div>
      </div>
    </footer>
  );
}
