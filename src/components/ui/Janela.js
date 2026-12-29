"use client";

import { useEffect, useId, useRef } from "react";

// Janela da campanha: um <dialog> nativo, que prende o foco e fecha com Esc.
// No celular ela sobe do rodapé e ocupa a largura toda.
export default function Janela({ titulo, aoFechar, children }) {
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    const janela = ref.current;
    if (!janela.open) janela.showModal();
    return () => janela.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        aoFechar();
      }}
      // Clique fora: o alvo é o próprio <dialog>, porque o conteúdo cobre a área interna.
      onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto border border-black border-t-[length:5px] border-t-[color:var(--ac-p)] bg-wi-paper p-0 text-wi-ink backdrop:bg-black/70 sm:m-auto sm:max-w-lg"
    >
      <div className="p-5">
        <h2 id={id} className="font-wi-display text-xl font-normal tracking-titulo">
          {titulo}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
