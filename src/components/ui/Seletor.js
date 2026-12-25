"use client";

import { useEffect, useId, useRef, useState } from "react";

// Lista de opções do sistema, no lugar do <select> nativo: o navegador não deixa estilizar
// as opções dele. Um componente só para os três fundos (`tema`): "neutro", "papel" e "escuro".
//
// `titulo`: texto grande no lugar da opção escolhida, com o rótulo só para leitor de tela.
//
//   <Seletor rotulo="Raça" valor={raca} opcoes={RACAS_COM_COR} onEscolher={setRaca} />
//
// opcoes: [{ valor, rotulo, cor?: { t, p } }]   `cor` mostra o quadradinho da raça.
// Teclado: ↑/↓, Enter ou Espaço abrem; ↑/↓, Home, End e letras navegam; Enter escolhe; Esc fecha.

const TEMAS = {
  neutro: {
    rotulo: "text-ink-faint",
    botao: "border-paper-line font-body text-ink focus:border-wax",
    aberto: "border-wax",
    lista: "border-ink border-t-wax bg-sheet font-body text-ink",
    destaque: "bg-paper-deep shadow-[inset_3px_0_0_var(--color-wax)]",
    atual: "text-ink-soft",
  },
  papel: {
    rotulo: "text-wi-graphite",
    botao: "border-wi-steel font-wi-body text-wi-ink focus:border-wi-blood",
    aberto: "border-wi-blood",
    lista: "border-wi-ink border-t-[var(--ac-p,var(--color-wi-blood))] bg-wi-paper font-wi-body text-wi-ink",
    destaque: "bg-wi-ink text-wi-bone",
    atual: "",
  },
  escuro: {
    rotulo: "text-wi-ash aba-raca:text-wi-fog",
    botao: "border-wi-steel font-wi-body text-wi-bone focus:border-[var(--ac-t)]",
    aberto: "border-[var(--ac-t)]",
    lista: "border-wi-steel border-t-[var(--ac-t)] bg-wi-ink font-wi-body text-wi-fog",
    destaque: "bg-wi-deep text-wi-bone",
    atual: "text-wi-ash",
  },
};

// Quadradinho com a cor da raça (tom de painel por dentro, tom de texto na borda).
export function MarcaCor({ cor }) {
  if (!cor) return null;
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 shrink-0 border"
      style={{ borderColor: cor.t, backgroundColor: cor.p }}
    />
  );
}

const semAcento = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function Seletor({ rotulo, valor, opcoes, onEscolher, tema = "papel", id, className = "", titulo }) {
  const gerado = useId();
  const base = id ?? gerado;
  const t = TEMAS[tema];
  const [aberto, setAberto] = useState(false);
  const [destaque, setDestaque] = useState(0);
  const botaoRef = useRef(null);
  const listaRef = useRef(null);

  const indiceAtual = Math.max(0, opcoes.findIndex((o) => o.valor === valor));
  const atual = opcoes[indiceAtual];

  // Ao abrir, o foco vai para a lista (para as setas funcionarem).
  useEffect(() => {
    if (aberto) listaRef.current?.focus();
  }, [aberto]);

  // Em lista longa, a opção em destaque fica sempre visível.
  useEffect(() => {
    if (aberto) listaRef.current?.children[destaque]?.scrollIntoView({ block: "nearest" });
  }, [aberto, destaque]);

  function abrir() {
    setDestaque(indiceAtual);
    setAberto(true);
  }

  function fechar() {
    setAberto(false);
    botaoRef.current?.focus();
  }

  function escolher(i) {
    fechar();
    if (opcoes[i].valor !== valor) onEscolher(opcoes[i].valor);
  }

  function teclaNoBotao(e) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      abrir();
    }
  }

  function teclaNaLista(e) {
    const ultimo = opcoes.length - 1;
    const ir = {
      ArrowDown: () => setDestaque((i) => Math.min(ultimo, i + 1)),
      ArrowUp: () => setDestaque((i) => Math.max(0, i - 1)),
      Home: () => setDestaque(0),
      End: () => setDestaque(ultimo),
      Enter: () => escolher(destaque),
      " ": () => escolher(destaque),
      Escape: fechar,
    }[e.key];
    if (ir) {
      e.preventDefault();
      ir();
    } else if (e.key.length === 1) {
      // Letra: pula para a próxima opção que começa com ela.
      const letra = semAcento(e.key);
      const ordem = opcoes.map((_, i) => (destaque + 1 + i) % opcoes.length);
      const achada = ordem.find((i) => semAcento(opcoes[i].rotulo).startsWith(letra));
      if (achada !== undefined) setDestaque(achada);
    }
  }

  return (
    // O foco saiu do componente (clique fora ou Tab): fecha a lista.
    <div className={`relative ${className}`} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAberto(false)}>
      <span id={`${base}-rotulo`} className={titulo ? "sr-only" : `block font-mono text-xs uppercase tracking-rotulo ${t.rotulo}`}>
        {rotulo}
      </span>
      <button
        ref={botaoRef}
        type="button"
        id={base}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-labelledby={`${base}-rotulo ${base}`}
        onClick={() => (aberto ? fechar() : abrir())}
        onKeyDown={teclaNoBotao}
        className={`flex min-h-11 w-full cursor-pointer items-center gap-2 border-b py-2 text-left outline-none ${titulo ? "font-wi-display! text-lg tracking-titulo" : "text-base"} ${t.botao} ${aberto ? t.aberto : ""}`}
      >
        {!titulo && <MarcaCor cor={atual.cor} />}
        <span className="min-w-0 flex-1 truncate">{titulo ?? atual.rotulo}</span>
        <svg
          aria-hidden="true"
          width="10"
          height="6"
          viewBox="0 0 10 6"
          className={`shrink-0 transition-transform ${aberto ? "rotate-180" : ""}`}
        >
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      {aberto && (
        <ul
          ref={listaRef}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${base}-rotulo`}
          aria-activedescendant={`${base}-${destaque}`}
          onKeyDown={teclaNaLista}
          className={`absolute left-0 top-full z-40 mt-1 max-h-80 w-full min-w-44 overflow-y-auto border border-t-2 py-1 outline-none ${t.lista}`}
        >
          {opcoes.map((o, i) => (
            <li
              key={o.valor}
              id={`${base}-${i}`}
              role="option"
              aria-selected={i === indiceAtual}
              onMouseEnter={() => setDestaque(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => escolher(i)}
              className={`flex min-h-11 cursor-pointer items-center gap-2.5 px-3 py-2 text-base ${i === destaque ? t.destaque : ""}`}
            >
              <MarcaCor cor={o.cor} />
              <span className="flex-1">{o.rotulo}</span>
              {i === indiceAtual && (
                <span className={`font-mono text-xs uppercase tracking-rotulo ${i === destaque && tema !== "neutro" ? "" : t.atual}`}>atual</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
