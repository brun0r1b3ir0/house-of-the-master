"use client";

import { useId, useState } from "react";

const SIGLAS = { GRAU_3: "3", GRAU_2: "2", GRAU_1: "1", ESPECIAL: "E", UNICO: "Ú" };

// Descrição e Efeito são textos separados, um em cada aba.
function Textos({ item }) {
  const id = useId();
  const [aba, setAba] = useState("descricao");
  const abas = [
    ["descricao", "Descrição"],
    ["efeito", "Efeito"],
  ];

  function setas(e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const outra = aba === "descricao" ? "efeito" : "descricao";
    setAba(outra);
    document.getElementById(`${id}-${outra}`)?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label={`Textos de ${item.nome}`} onKeyDown={setas} className="flex border-b border-wi-ink">
        {abas.map(([chave, nome]) => (
          <button
            key={chave}
            type="button"
            role="tab"
            id={`${id}-${chave}`}
            aria-selected={aba === chave}
            aria-controls={`${id}-texto`}
            tabIndex={aba === chave ? 0 : -1}
            onClick={() => setAba(chave)}
            className={`-mb-px min-h-11 border px-4 font-mono text-xs uppercase tracking-rotulo md:min-h-9 ${
              aba === chave ? "border-wi-ink border-b-wi-paper bg-wi-paper text-wi-ink" : "border-transparent text-wi-graphite hover:text-wi-ink"
            }`}
          >
            {nome}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${id}-texto`}
        aria-labelledby={`${id}-${aba}`}
        className="border-x border-b border-wi-ink bg-wi-paper p-3 text-base whitespace-pre-line [overflow-wrap:anywhere]"
      >
        {item[aba] || <span className="italic text-wi-graphite">Sem texto.</span>}
      </div>
    </div>
  );
}

// Uma Habilidade ou Falha da lista: letra do grau, nome e dados; aberta, mostra os textos e as ações.
export default function ItemHabilidade({ item, dados, principal, acoes, aberto, aoAlternar }) {
  const id = useId();
  return (
    <li className="border-b border-wi-line py-3 last:border-b-0">
      <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-start gap-x-3 gap-y-2 md:grid-cols-[44px_minmax(0,1fr)_auto_32px] md:items-center">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 items-center justify-center bg-[var(--ac-p)] font-wi-display text-xl leading-none text-wi-bone"
        >
          {SIGLAS[item.grau]}
        </span>
        <div className="min-w-0">
          <h4 className="text-lg leading-tight [overflow-wrap:anywhere]">{item.nome}</h4>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-sm text-wi-graphite">{dados}</p>
        </div>
        <button
          type="button"
          onClick={aoAlternar}
          aria-expanded={aberto}
          aria-controls={id}
          aria-label={`${aberto ? "Recolher" : "Abrir"} ${item.nome}`}
          className="h-11 w-11 border border-wi-ink font-mono text-base leading-none transition-colors hover:bg-wi-ink hover:text-wi-bone md:col-start-4 md:row-start-1 md:h-8 md:w-8"
        >
          {aberto ? "−" : "+"}
        </button>
        {principal && <div className="col-start-2 col-end-4 md:col-start-3 md:col-end-4 md:row-start-1">{principal}</div>}
      </div>
      {aberto && (
        <div id={id} className="mt-3 md:pl-14">
          <Textos item={item} />
          {acoes && <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">{acoes}</div>}
        </div>
      )}
    </li>
  );
}
