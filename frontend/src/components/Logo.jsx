export default function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-flame to-gold">
        <svg viewBox="0 0 24 24" className="size-5 fill-ink" aria-hidden="true">
          <path d="M6 4l13 8-13 8z" />
          <path d="M19 1l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" />
        </svg>
      </span>
      <span>
        Cine<span className="text-gold">OTT</span>
      </span>
    </span>
  );
}