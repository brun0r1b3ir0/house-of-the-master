"use client";

import { useState } from "react";

// Peças comuns das abas de raça (Vampirismo, A Marca).
export const rotuloSecao = "mb-1 mt-4 font-mono text-xs uppercase tracking-rotulo text-wi-graphite";
// Texto explicativo das regras: frase completa, tamanho de leitura.
export const explicacao = "text-sm leading-snug";
export const botao =
  "min-h-11 border border-wi-ink px-3 md:min-h-9 font-mono text-xs uppercase tracking-rotulo text-wi-ink " +
  "transition-colors enabled:hover:bg-wi-ink enabled:hover:text-wi-bone disabled:cursor-not-allowed disabled:opacity-40";
// `!`: precisa vencer o texto e a borda do `botao`, que tem as mesmas propriedades.
export const botaoAtivo = "border-[var(--ac-p)]! bg-[var(--ac-p)] text-wi-bone!";
const tituloPainel = "font-wi-display text-xl font-normal tracking-titulo text-[var(--ac-p)]";

// Painel "tingido" das abas de raça: papel misturado com a cor da raça e faixa grossa no topo.
export default function Painel({ titulo, children, recolhivel = false, iniciaAberto = true, resumo, acao }) {
  const [aberto, setAberto] = useState(iniciaAberto);
  const mostrar = !recolhivel || aberto;

  return (
    <section className="min-w-0 border border-black border-t-[length:5px] border-t-[color:var(--ac-p)] bg-[color-mix(in_srgb,var(--ac-p)_7%,var(--color-wi-paper))] p-4 text-wi-ink">
      <div className="flex items-center justify-between gap-2">
        <h3 className={tituloPainel}>{titulo}</h3>
        {acao}
        {recolhivel && (
          <div className="flex items-center gap-2">
            {!aberto && resumo && <span className="font-mono text-xs text-[var(--ac-p)]">{resumo}</span>}
            <button
              type="button"
              onClick={() => setAberto(!aberto)}
              aria-expanded={aberto}
              title={aberto ? `Recolher ${titulo}` : `Expandir ${titulo}`}
              className="h-11 w-11 md:h-8 md:w-8 shrink-0 border border-wi-ink font-mono text-base leading-none transition-colors hover:bg-wi-ink hover:text-wi-bone"
            >
              {aberto ? "−" : "+"}
            </button>
          </div>
        )}
      </div>
      {mostrar && <div className="mt-1">{children}</div>}
    </section>
  );
}

export function Linha({ rotulo, detalhe, children }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-wi-line py-1.5 text-base">
      <span>
        {rotulo} {detalhe && <small className="font-mono text-xs text-wi-graphite">{detalhe}</small>}
      </span>
      <b className="text-right font-mono text-sm font-medium text-[var(--ac-p)]">{children}</b>
    </div>
  );
}
