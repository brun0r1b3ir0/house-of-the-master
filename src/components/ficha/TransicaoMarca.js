"use client";

import { useEffect } from "react";
import Vegvisir from "./Vegvisir";

// Transição ao abrir A Marca: a sombra nasce no ponto tocado, o Vegvisir se risca no centro,
// a aba troca por baixo e tudo se dissolve. Animação no globals.css (classes `marca-*`).
// Mesmo contrato da TransicaoSangue: onCobrir troca a aba, onFim remove a camada.
export default function TransicaoMarca({ x, y, onCobrir, onFim }) {
  useEffect(() => {
    const cobrir = setTimeout(onCobrir, 800);
    const fim = setTimeout(onFim, 1650);
    return () => {
      clearTimeout(cobrir);
      clearTimeout(fim);
    };
    // Roda uma vez por transição; onCobrir/onFim só chamam setState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div aria-hidden="true" className="marca-camada">
      <span className="marca-sombra" style={{ left: x, top: y }} />
      <Vegvisir nivel={1} className="marca-risco" />
    </div>
  );
}
