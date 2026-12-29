// Impressão digital do Humano. As linhas são calculadas uma vez: anéis em volta de um núcleo,
// levemente tortos e com falhas, como numa digital em tinta.

const PASSOS = 72;

/** Anel número `i` (0 = núcleo). Unidade: a distância entre duas linhas é 1. */
function anel(i) {
  const r = i + 0.55;
  let d = "";
  for (let k = 0; k <= PASSOS; k++) {
    const a = (k / PASSOS) * Math.PI * 2 + i * 0.9;
    // Espiral: cada volta termina onde a próxima começa a se afastar.
    const raio = r + (k / PASSOS - 0.5) * 0.2;
    const torto = 1 + 0.07 * Math.sin(a * 2 + 0.6) + 0.035 * Math.sin(a * 3 + 1.9) + 0.012 * Math.sin(a * 5 + i * 0.5);
    const x = raio * torto * Math.cos(a) * 0.86;
    // Embaixo do núcleo as linhas se abrem.
    const y = raio * torto * Math.sin(a) * (Math.sin(a) > 0 ? 1.12 : 1.24);
    d += `${k ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

/** Falhas da linha, em fração do comprimento: do mesmo tamanho em todos os anéis, em pontos diferentes. */
function falhas(i) {
  if (i < 2) return undefined; // o núcleo é inteiro
  const a = 0.17 + ((i * 37) % 23) / 100;
  const b = 0.31 + ((i * 53) % 19) / 100;
  const vao = 0.17 / (i + 0.55);
  return `${a} ${vao} ${b} ${vao} ${1 - a - b - vao * 2} 0`;
}

export const criarLinhas = (total) => Array.from({ length: total }, (_, i) => ({ d: anel(i), falhas: falhas(i) }));

const LINHAS = criarLinhas(17);

// `nivel` de 0 a 5: a digital fica mais completa a cada Classe, do núcleo para fora.
export default function Digital({ nivel = 0, className = "" }) {
  const acesas = nivel >= 5 ? LINHAS.length : 2 + nivel * 2; // só a última Classe acende até a borda
  return (
    <svg viewBox="-10.4 -14.4 20.8 28.8" fill="none" stroke="currentColor" strokeWidth="0.52" strokeLinecap="round" aria-hidden="true" className={className}>
      <clipPath id="digital-dedo">
        <path d="M0-14C6.6-14 10-8.6 10-1.4C10 7.4 6.2 14 0 14S-10 7.4-10-1.4C-10-8.6-6.6-14 0-14Z" />
      </clipPath>
      <g clipPath="url(#digital-dedo)">
        {LINHAS.map((l, i) => (
          <path key={i} d={l.d} pathLength="1" strokeDasharray={l.falhas} opacity={i < acesas ? 1 : 0.22} />
        ))}
      </g>
    </svg>
  );
}
