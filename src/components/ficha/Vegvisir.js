// Vegvisir da Marca. O traço engrossa com o nível: no 0 é um risco na pele; no 1, uma marca acesa.
const BRACOS = [
  "M0-9V-45M-7-45v5a7 7 0 0 0 14 0v-5M-4-20H4M-4-25H4",
  "M0-9V-45M-6-39L0-45L6-39M-6-32L0-38L6-32M-4-19H4",
  "M0-9V-42M-7-42H7M-7-47V-37M7-47V-37M-4-20H4M-4-25H4M-4-30H4",
  "M0-9V-38M-5-43a5 5 0 1 0 10 0a5 5 0 1 0-10 0M-5-22H5",
  "M0-9V-45M-7-38v-7M7-38v-7M-7-38H7M-4-19H4M-4-24H4",
  "M0-9V-45M-7-45L0-36L7-45M-5-28H5",
  "M0-9V-45M-7-36a7 7 0 0 1 14 0M-4-19H4M-4-24H4",
  "M0-9V-45M-6-45H6M-6-39H6M-6-33H6M-4-19H4",
];

export default function Vegvisir({ nivel = 0, className = "" }) {
  return (
    <svg viewBox="-52 -52 104 104" fill="none" stroke="currentColor" strokeWidth={nivel > 0 ? 2.6 : 1.1} strokeLinecap="square" aria-hidden="true" className={className}>
      <circle r="5" />
      {BRACOS.map((d, i) => (
        <path key={i} d={d} pathLength="1" transform={`rotate(${i * 45})`} />
      ))}
    </svg>
  );
}
