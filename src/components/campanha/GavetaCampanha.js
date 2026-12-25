"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ItensMenu } from "./MenuCampanha";

const botaoIcone = "flex h-11 w-11 shrink-0 items-center justify-center text-wi-bone";

function Icone({ d }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

// Menu da campanha no celular: botão ☰ que abre uma gaveta pela esquerda.
// É um <dialog> nativo: o navegador já prende o foco dentro dele, fecha com Esc (e com o
// "voltar" do Android) e devolve o foco ao botão. A animação está no globals.css (`.gaveta`).
export default function GavetaCampanha({ itens, titulo, detalhe }) {
  const gaveta = useRef(null);
  const [aberta, setAberta] = useState(false);

  function abrir() {
    gaveta.current.showModal();
    setAberta(true);
  }
  const fechar = () => gaveta.current.close();

  return (
    <div className="-ml-3 md:hidden">
      <button type="button" onClick={abrir} aria-label="Abrir menu" aria-haspopup="dialog" aria-expanded={aberta} className={botaoIcone}>
        <Icone d="M3 6h16M3 11h16M3 16h16" />
      </button>

      <dialog
        ref={gaveta}
        aria-label="Menu da campanha"
        onClose={() => setAberta(false)}
        // Toque fora: o alvo é o próprio <dialog>, porque o conteúdo cobre toda a área interna.
        onClick={(e) => e.target === e.currentTarget && fechar()}
        className="gaveta m-0 h-dvh max-h-none w-72 max-w-[85vw] border-r border-wi-steel bg-wi-ink p-0 font-wi-body text-wi-bone backdrop:bg-black/70"
      >
        <div className="flex h-full flex-col overflow-y-auto">
          <div className="flex items-start justify-between gap-2 border-b border-wi-deep py-3 pl-4 pr-2">
            <div className="min-w-0 pt-2">
              <b className="block font-wi-display text-xl font-normal">{titulo}</b>
              <span className="mt-1 block font-mono text-xs uppercase leading-snug tracking-rotulo text-wi-ash">{detalhe}</span>
            </div>
            <button type="button" onClick={fechar} aria-label="Fechar menu" className={botaoIcone}>
              <Icone d="M4 4l14 14M18 4L4 18" />
            </button>
          </div>

          <nav aria-label="Navegação da campanha" className="flex flex-col gap-1 py-3 pr-4">
            <ItensMenu itens={itens} aoEscolher={fechar} />
          </nav>

          <Link
            href="/campanhas"
            onClick={fechar}
            className="mt-auto flex min-h-14 shrink-0 items-center border-t border-wi-deep px-4 font-mono text-xs uppercase tracking-rotulo text-wi-bone"
          >
            ← Minhas campanhas
          </Link>
        </div>
      </dialog>
    </div>
  );
}
