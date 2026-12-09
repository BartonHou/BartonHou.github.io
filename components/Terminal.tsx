export default function Terminal({
  channel,
  title,
  children,
  className = "",
}: {
  channel: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-lg border border-rule bg-surface shadow-[0_20px_40px_-20px_rgba(2,10,14,0.85)] ${className}`}>
      <div className="flex items-center gap-3 border-b border-rule bg-surface-2 px-4 py-2.5 font-mono text-xs text-muted">
        <span className="inline-flex items-center gap-2 text-accent">
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent" aria-hidden />
          {channel}
        </span>
        <span className="ml-auto">{title}</span>
      </div>
      <div className="p-8">{children}</div>
    </div>
  );
}
