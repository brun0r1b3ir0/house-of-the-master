"use client";

import { CLASSES, normalizarRaca } from "@/lib/warif";
import Digital from "./Digital";
import ListaFalhas from "./ListaFalhas";
import ListaHabilidades from "./ListaHabilidades";
import Painel, { Linha, rotuloSecao } from "./Painel";

const NOMES_REQUISITO = {
  melhorDoMundo: "Melhor do Mundo",
  periciasAcima50: "Perícias com 50% ou mais",
  eh: "EH total",
};

// O que falta para a próxima Classe: número atual, necessário e barra.
function Requisito({ chave, atual, necessario, ok }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-base">
        <span>{NOMES_REQUISITO[chave]}</span>
        <b className={`font-mono text-sm font-medium ${ok ? "text-wi-ink" : "text-wi-graphite"}`}>
          {atual} / {necessario}
        </b>
      </div>
      <div className="mt-1 h-1.5 bg-wi-line" aria-hidden="true">
        <div className="h-full bg-[var(--ac-p)]" style={{ width: `${Math.min(100, (atual / necessario) * 100)}%` }} />
      </div>
    </li>
  );
}

// Só informação: a ficha não controla as ações do turno.
function Focar({ className }) {
  return (
    <div className={className}>
      <h4 className={`${rotuloSecao} mt-0!`}>Focar</h4>
      <Linha rotulo="Efeito">+1 ação bônus</Linha>
      <Linha rotulo="Custo">Ação de movimento</Linha>
      <Linha rotulo="Dura até">Seu próximo turno</Linha>
    </div>
  );
}

// Classe do Humano e do Caçador. Só o Humano tem a digital, que se completa a cada Classe.
function Classe({ habilidades, humano }) {
  const { classe, beneficios, proxima } = habilidades;
  const degrau = CLASSES.findIndex((c) => c.chave === classe.chave) + 1; // 0 = sem Classe

  return (
    <section className="border border-black bg-[color-mix(in_srgb,var(--ac-p)_7%,var(--color-wi-paper))] text-wi-ink md:grid md:grid-cols-[minmax(240px,320px)_minmax(0,1fr)]">
      <div className="flex flex-wrap items-center gap-5 bg-[var(--ac-p)] p-5 text-wi-bone md:flex-col md:flex-nowrap md:items-stretch md:justify-between">
        {humano && <Digital nivel={degrau} className="h-32 shrink-0 md:mx-auto md:h-48" />}
        {/* Sem min-w-0: se o nome da Classe não couber ao lado da digital, desce para a linha de baixo. */}
        <div className="flex-1 md:flex-none">
          <h3 className="font-wi-display text-2xl font-normal leading-none tracking-titulo md:text-3xl">{classe.nome}</h3>
          <div role="img" aria-label={`Classe ${degrau} de ${CLASSES.length}`} className="mt-3 grid grid-cols-5 gap-1">
            {CLASSES.map((c, i) => (
              <span key={c.chave} className={`h-1.5 border border-wi-bone ${i < degrau ? "bg-wi-bone" : ""}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="grid content-start gap-x-8 p-4 md:p-6 lg:grid-cols-2">
        <div>
          <h4 className={`${rotuloSecao} mt-0!`}>Benefícios</h4>
          <Linha rotulo="Recuperação">{beneficios.recuperacaoPE}</Linha>
          {beneficios.bonusPE > 0 && <Linha rotulo="PE máximo">+{beneficios.bonusPE}</Linha>}
          {beneficios.acoesBonus > 0 && <Linha rotulo="Ação bônus">+{beneficios.acoesBonus}</Linha>}
          {beneficios.grauUnico && <Linha rotulo="Grau Único">Liberado</Linha>}
          {humano && proxima && <Focar className="mt-5" />}
        </div>
        {humano && !proxima && <Focar className="mt-5 lg:mt-0" />}
        {proxima && (
          <div className="mt-5 lg:mt-0">
            <h4 className={`${rotuloSecao} mt-0!`}>Para {proxima.classe.nome}</h4>
            <ul className="mt-2 grid gap-3">
              {proxima.requisitos.map((r) => (
                <Requisito key={r.chave} {...r} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function Espacos({ eh }) {
  const negativo = eh.livre < 0;
  const usado = eh.total > 0 ? Math.min(100, (eh.ocupado / eh.total) * 100) : eh.ocupado > 0 ? 100 : 0;
  const origens = [
    eh.cacas === undefined ? ["Perícias", eh.pericias] : ["Caçadas", eh.cacas],
    ["Falhas", eh.falhas],
  ];

  return (
    <Painel titulo="Espaços de Habilidade">
      <dl className="mt-2 grid grid-cols-3 gap-4">
        {[["Livre", eh.livre], ["Ocupado", eh.ocupado], ["Total", eh.total]].map(([nome, n], i) => (
          <div key={nome} className={`border-t-2 pt-2 ${i === 0 ? (negativo ? "border-wi-blood" : "border-[var(--ac-p)]") : "border-wi-line"}`}>
            <dt className="text-base leading-tight">{nome}</dt>
            <dd className={`font-wi-display text-3xl leading-none tracking-titulo ${i === 0 ? (negativo ? "text-wi-blood" : "text-[var(--ac-p)]") : ""}`}>
              {n < 0 ? `−${-n}` : n}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 h-3 border border-wi-ink" aria-hidden="true">
        <div className={`h-full ${negativo ? "bg-wi-blood" : "bg-[var(--ac-p)]"}`} style={{ width: `${usado}%` }} />
      </div>
      <p className="mt-2 flex flex-wrap gap-x-5 font-mono text-sm text-wi-graphite">
        {origens.map(([nome, n]) => (
          <span key={nome}>
            {nome} {n}
          </span>
        ))}
      </p>
      {negativo && (
        <p role="alert" className="mt-3 bg-wi-blood px-3 py-2 text-base text-wi-bone">
          {eh.livre === -1 ? "Falta" : "Faltam"} {-eh.livre} EH. Escolha quais Habilidades saem.
        </p>
      )}
    </Painel>
  );
}

function MelhorDoMundo({ nomes }) {
  return (
    <Painel titulo="Melhor do Mundo">
      {nomes.length > 0 ? (
        <ul>
          {nomes.map((nome) => (
            <li key={nome} className="flex items-baseline justify-between gap-3 border-b border-wi-line py-1.5 text-base">
              <span className="min-w-0 [overflow-wrap:anywhere]">{nome}</span>
              <b className="shrink-0 font-mono text-sm font-medium text-[var(--ac-p)]">Privilegiado</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-2 text-base italic text-wi-graphite">Nenhuma perícia com 90%.</p>
      )}
    </Painel>
  );
}

// Aba de todas as raças. Humano e Caçador ganham Classe, Melhor do Mundo, Aprimorar e Degradar;
// Focar é só do Humano. `pericias` já vem sem as que a raça não usa (Olfato).
export default function AbaHabilidades({ ficha, calc, pericias, editavel, alterar }) {
  const { habilidades } = calc;
  const humano = normalizarRaca(ficha.raca) === "HUMANO";
  const comClasse = habilidades.classe !== null;

  return (
    <div className="grid gap-4">
      <h2 className="sr-only">Habilidades</h2>
      {comClasse && <Classe habilidades={habilidades} humano={humano} />}
      <Espacos eh={habilidades.eh} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 gap-4">
          <ListaHabilidades ficha={ficha} calc={calc} pericias={pericias} editavel={editavel} alterar={alterar} />
          <ListaFalhas ficha={ficha} calc={calc} editavel={editavel} alterar={alterar} />
        </div>
        <MelhorDoMundo nomes={habilidades.melhoresDoMundo} />
      </div>
    </div>
  );
}
