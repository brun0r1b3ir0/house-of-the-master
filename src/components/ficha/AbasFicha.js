"use client";

import { useRef, useState } from "react";

export const NOMES_RACA = {
  BRUXO: "Bruxaria",
  VAMPIRO: "Vampirismo",
  LOBISOMEM: "Licantropia",
  CACADOR: "A Marca",
  VIAJANTE: "Natureza",
};

// Raças cuja aba já existe. As outras aparecem cinza, "em breve".
export const RACAS_COM_ABA = ["VAMPIRO", "CACADOR"];

const base = "flex min-h-11 items-center gap-3 px-4 font-mono text-xs uppercase tracking-rotulo whitespace-nowrap lg:px-3";

// Abas na ordem da tela. Sem `destino` = ainda não existe ("em breve").
function listarAbas(raca) {
  const nomeRaca = NOMES_RACA[raca];
  return [
    { nome: "Combate" },
    { nome: "Treinamento" },
    { nome: "Ficha Geral", destino: "geral" },
    { nome: "Habilidades", destino: "habilidades" },
    { nome: "Inventário" },
    { nome: "Histórico" },
    ...(nomeRaca ? [{ nome: nomeRaca, daRaca: true, destino: RACAS_COM_ABA.includes(raca) ? "raca" : undefined }] : []),
  ];
}

// `aba-raca:` (variante do globals.css) clareia o texto quando a aba da raça está aberta,
// porque o fundo tingido derruba o contraste do cinza normal.
function Aba({ aba, ativa, onClick }) {
  if (!aba.destino) {
    return (
      <span aria-disabled="true" title="Em breve" className={`${base} cursor-not-allowed justify-between text-wi-ash/80`}>
        {aba.nome}
        <em className="border border-wi-steel/60 px-1.5 py-px not-italic lg:hidden">em breve</em>
      </span>
    );
  }
  // A aba da raça é igual às outras; só o texto usa a cor da raça (vermelho no vampiro).
  const cor = aba.daRaca
    ? `text-[var(--ac-l)] ${ativa ? "" : "hover:text-wi-bone"}`
    : ativa
      ? "text-wi-bone"
      : "text-wi-ash hover:text-wi-bone aba-raca:text-wi-fog aba-raca:hover:text-wi-bone";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={ativa ? "page" : undefined}
      className={`${base} w-full border-l-2 text-left transition-colors lg:w-auto lg:border-b-2 lg:border-l-0 ${cor} ${
        ativa ? "border-[var(--ac-t)]" : "border-transparent"
      }`}
    >
      {aba.nome}
    </button>
  );
}

// Presa abaixo do cabeçalho em todas as telas, com um degradê embaixo que indica conteúdo escondido.
// PC: abas em linha. Celular e tablet: botão com o nome da aba aberta, que abre a lista. Assim nada rola para o lado e dá para trocar de aba no meio da ficha.
// `onTrocar(destino, evento)`: o evento do clique vai junto para a transição de sangue
// saber de onde nascer.
export default function AbasFicha({ raca, ativa, onTrocar }) {
  const [aberta, setAberta] = useState(false);
  const botao = useRef(null);
  const abas = listarAbas(raca);
  const atual = abas.find((a) => a.destino === ativa);

  function trocar(destino, evento) {
    setAberta(false);
    onTrocar(destino, evento);
  }

  function teclas(e) {
    if (e.key !== "Escape" || !aberta) return;
    setAberta(false);
    botao.current?.focus();
  }

  return (
    <nav
      aria-label="Seções da ficha"
      onKeyDown={teclas}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAberta(false)}
      className={
        "sticky top-(--altura-topo) z-15 -mx-4 border-y border-wi-steel/40 bg-(--fundo-ficha) md:mx-0 md:border-x lg:-mx-1 lg:border-x-0 lg:border-t-0 " +
        // Degradê: tem a altura do espaço até o primeiro card, então só aparece quando algo passa por baixo.
        "after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:-z-10 after:h-4 after:bg-linear-to-b after:from-(--fundo-ficha) after:to-transparent"
      }
    >
      <button
        ref={botao}
        type="button"
        onClick={() => setAberta(!aberta)}
        aria-expanded={aberta}
        aria-controls="abas-ficha"
        aria-label={`Seção da ficha: ${atual.nome}`}
        className="flex min-h-12 w-full items-center justify-between px-4 font-mono text-sm uppercase tracking-rotulo lg:hidden"
      >
        <span className={atual.daRaca ? "text-[var(--ac-l)]" : "text-wi-bone"}>{atual.nome}</span>
        <svg aria-hidden="true" width="12" height="8" viewBox="0 0 10 6" className={`transition-transform ${aberta ? "rotate-180" : ""}`}>
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      <div
        id="abas-ficha"
        className={
          "inset-x-0 top-full border-b border-wi-steel bg-wi-ink py-2 lg:static lg:flex lg:flex-wrap lg:gap-1 lg:border-b-0 lg:bg-transparent lg:py-0 " +
          (aberta ? "absolute" : "hidden")
        }
      >
        {abas.map((aba) => (
          <Aba key={aba.nome} aba={aba} ativa={aba === atual} onClick={(e) => trocar(aba.destino, e)} />
        ))}
      </div>
    </nav>
  );
}
