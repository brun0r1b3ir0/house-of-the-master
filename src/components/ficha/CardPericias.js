"use client";

import { useMemo, useState } from "react";
import Card from "@/components/campanha/Card";
import { metade, quinto } from "@/lib/warif";
import { CampoNumero } from "./controles";

const normalizar = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Celular: duas linhas por perícia (nome e marcas em cima, números embaixo), sem rolar para o lado.
// A partir de `md`: tabela de uma linha, com as marcas na última coluna.
const GRADE =
  "grid grid-cols-[minmax(0,1fr)_52px_76px_32px_32px] items-center gap-x-1.5 " +
  "md:grid-cols-[minmax(0,1.6fr)_104px_52px_92px_34px_34px_minmax(132px,1fr)]";

const NOMES_CATEGORIA = {
  FISICA: "Física",
  COMBATE: "Combate",
  MENTAL: "Mental",
  INTERPESSOAL: "Interpessoal",
  DESCONHECIDA: "Primordial",
};
const nomeCategoria = (c) => NOMES_CATEGORIA[c] ?? c;

const marca = "inline-flex items-center border px-1.5 py-0.5 font-mono text-xs leading-tight ";

// "Mágica" e "Melhor do Mundo" podem aparecer juntas. Perícia comum não mostra nada.
export function Marcas({ pericia }) {
  if (!pericia.magica && !pericia.melhorDoMundo) return null;
  return (
    <span className="col-span-full flex flex-wrap gap-1 md:order-last md:col-span-1">
      {pericia.magica && <span className={marca + "border-[var(--ac-p)] bg-[var(--ac-p)] text-wi-bone"}>Mágica</span>}
      {pericia.melhorDoMundo && (
        <span title="Privilegiado em todas as rolagens" className={marca + "border-wi-ink text-wi-ink"}>
          Melhor do Mundo
        </span>
      )}
    </span>
  );
}

const chip =
  "min-h-11 border px-3 md:min-h-9 font-mono text-xs uppercase tracking-rotulo transition-colors ";
const chipOff = "border-wi-ink text-wi-ink hover:bg-wi-line";
const chipOn = "border-[var(--ac-p)] bg-[var(--ac-p)] text-wi-bone";

const acompanhaAtributo = (nome) => nome === "Esquivar" || nome.startsWith("Língua Nativa");

export default function CardPericias({ pericias = [], editavel, alterar }) {
  const [categoria, setCategoria] = useState("");
  const [busca, setBusca] = useState("");

  const categorias = useMemo(
    () => [...new Set(pericias.map((p) => p.categoria).filter(Boolean))],
    [pericias],
  );

  const visiveis = useMemo(() => {
    const q = normalizar(busca.trim());
    return pericias
      .filter((p) => !categoria || p.categoria === categoria)
      .filter((p) => !q || normalizar(p.nome).includes(q));
  }, [pericias, categoria, busca]);

  return (
    <Card titulo="Perícias">
      <input
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="buscar perícia"
        aria-label="Buscar perícia"
        className="mb-3 w-full rounded-none border-0 border-b border-wi-ink bg-transparent min-h-11 px-0.5 font-mono text-xs text-wi-ink outline-none placeholder:text-wi-graphite focus:border-[var(--ac-p)]"
      />

      <div className="mb-3 flex flex-wrap gap-1.5">
        <button type="button" aria-pressed={!categoria} onClick={() => setCategoria("")} className={chip + (!categoria ? chipOn : chipOff)}>
          Todas
        </button>
        {categorias.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === categoria}
            onClick={() => setCategoria(c === categoria ? "" : c)}
            className={chip + (c === categoria ? chipOn : chipOff)}
          >
            {nomeCategoria(c)}
          </button>
        ))}
      </div>

      <div>
        <div className={`${GRADE} border-b border-wi-ink pb-1 font-mono text-xs uppercase tracking-rotulo text-wi-graphite`}>
          <span>Perícia</span>
          <span className="hidden md:block">Categoria</span>
          <span className="text-center">Valor</span>
          <span className="text-center">Efetivo</span>
          <span className="text-center">½</span>
          <span className="text-center">⅕</span>
          <span className="hidden md:block">Marcas</span>
        </div>

        {visiveis.length === 0 && <p className="py-3 italic text-wi-graphite">Nenhuma perícia encontrada.</p>}

        {visiveis.map((p) => (
          <div key={p.nome} className={`${GRADE} border-b border-wi-line py-1.5 text-base`}>
            <span className="col-span-full md:col-span-1">{p.nome}</span>
            <Marcas pericia={p} />
            <span className="font-mono text-xs text-wi-graphite">{nomeCategoria(p.categoria)}</span>
            <span className="text-center font-mono text-sm">
              {editavel ? (
                // Digitar um valor grava o ganho: valor − inicial. Não desce abaixo do inicial.
                <CampoNumero
                  valor={p.valor}
                  min={p.valorInicial}
                  max={999}
                  rotulo={`Valor de ${p.nome}`}
                  onConfirmar={(v) => alterar(`pericias.${p.nome}.ganho`, v - p.valorInicial)}
                  className="w-10"
                />
              ) : (
                p.valor
              )}
            </span>
            <span
              className="text-center font-mono text-sm"
              title={acompanhaAtributo(p.nome) ? "Inicial acompanha o atributo digitado" : undefined}
            >
              <span className="text-wi-graphite">({p.valorInicial})</span>
              {acompanhaAtributo(p.nome) && <sup className="text-xs text-[var(--ac-p)]">↔</sup>}{" "}
              <b className="text-sm text-[var(--ac-p)]">{p.efetivo}</b>
            </span>
            <span className="text-center font-mono text-sm">{metade(p.efetivo)}</span>
            <span className="text-center font-mono text-sm">{quinto(p.efetivo)}</span>
          </div>
        ))}
      </div>

      <p className="mt-2 font-mono text-xs text-wi-graphite">
        {visiveis.length} de {pericias.length} perícias
      </p>
    </Card>
  );
}