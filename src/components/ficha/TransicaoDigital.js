"use client";

import { useEffect } from "react";
import { criarLinhas } from "./Digital";

const LINHAS = criarLinhas(44);

// Transição ao abrir Habilidades no Humano: o dedo encosta no ponto tocado e a digital em tinta
// cresce, linha em volta de linha, até cobrir a tela. A aba troca por baixo e a tinta some.
// Animação no globals.css (classes `digital-*`). Mesmo contrato da TransicaoSangue:
// onCobrir troca a aba, onFim remove a camada.
export default function TransicaoDigital({ x, y, onCobrir, onFim }) {
  useEffect(() => {
    const cobrir = setTimeout(onCobrir, 850);
    const fim = setTimeout(onFim, 1650);
    return () => {
      clearTimeout(cobrir);
      clearTimeout(fim);
    };
    // Roda uma vez por transição; onCobrir/onFim só chamam setState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div aria-hidden="true" className="digital-camada" style={{ "--x": `${x}px`, "--y": `${y}px` }}>
      <svg viewBox="-44 -44 88 88" fill="none" stroke="currentColor" strokeWidth="0.55" strokeLinecap="round" className="digital-linhas">
        {LINHAS.map((l, i) => (
          <path key={i} d={l.d} pathLength="1" strokeDasharray={l.falhas} />
        ))}
      </svg>
    </div>
  );
}
