// Marca do House of the Master. Um desenho só para todas as telas de fora da campanha.
export default function Logo({ tamanho = 22 }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 22 22" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="20" height="20" className="stroke-ink" />
      <line x1="5" y1="7" x2="17" y2="7" className="stroke-wax" />
      <line x1="5" y1="11" x2="14" y2="11" className="stroke-paper-line" />
      <line x1="5" y1="15" x2="17" y2="15" className="stroke-paper-line" />
    </svg>
  );
}
