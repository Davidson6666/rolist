export default function SectionDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-2" role="separator">
      <span className="h-px flex-1 bg-line" />
      {label && (
        <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted">
          {label}
        </span>
      )}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
