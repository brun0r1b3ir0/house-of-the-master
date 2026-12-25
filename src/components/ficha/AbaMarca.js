"use client";

import { useState } from "react";
import {
  NIVEIS_MARCA,
  PRESAS,
  REGENERACAO,
  bonusDaMarca,
  ehDasCacas,
  nivelDaMarca,
} from "@/lib/warif/marca";
import { desenhoDaRuna } from "@/lib/warif/runas";
import { BotaoPasso, CampoNumero } from "./controles";
import Painel, { botao, botaoAtivo, rotuloSecao } from "./Painel";
import Vegvisir from "./Vegvisir";

const ATRIBUTOS_DA_MARCA = ["FOR", "DES", "POD", "INT", "CON"];

function Numero({ rotulo, valor }) {
  return (
    <div className={`border-t-2 pt-2 ${valor ? "border-[var(--ac-p)]" : "border-wi-line"}`}>
      <span className="block text-base leading-tight">{rotulo}</span>
      <b className={`font-wi-display text-2xl font-normal tracking-titulo ${valor ? "text-[var(--ac-p)]" : "text-wi-graphite"}`}>
        {valor ? `+${valor}` : "—"}
      </b>
    </div>
  );
}

// Nível, desenho da Marca e bônus somados. O jogador pode corrigir o nível à mão.
function Nivel({ nivel, editavel, alterar }) {
  const bonus = bonusDaMarca(nivel);
  return (
    <section className="border border-black bg-[color-mix(in_srgb,var(--ac-p)_7%,var(--color-wi-paper))] text-wi-ink md:grid md:grid-cols-[minmax(240px,320px)_minmax(0,1fr)]">
      <div className="flex items-center gap-5 bg-[var(--ac-p)] p-5 text-wi-bone md:flex-col md:items-stretch md:justify-between">
        <Vegvisir nivel={nivel} className="w-28 shrink-0 md:mx-auto md:w-52" />
        <h3 className="font-wi-display text-3xl font-normal leading-none tracking-titulo">Nível {nivel}</h3>
      </div>

      <div className="p-4 md:p-6">
        {/* Somente leitura (Mestre): o nível já aparece ao lado do desenho, sem botões. */}
        {editavel && (
          <div role="group" aria-label="Nível da Marca" className="flex gap-2">
            {NIVEIS_MARCA.map((n) => (
              <button
                key={n.nivel}
                type="button"
                aria-pressed={n.nivel === nivel}
                onClick={() => n.nivel !== nivel && alterar("marca.nivel", n.nivel)}
                className={`${botao} flex-1 ${n.nivel === nivel ? botaoAtivo : ""}`}
              >
                Nível {n.nivel}
              </button>
            ))}
          </div>
        )}

        <h4 className={rotuloSecao}>Atributos</h4>
        <div className="mt-2 grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-5">
          {ATRIBUTOS_DA_MARCA.map((k) => (
            <Numero key={k} rotulo={k} valor={bonus.atributos[k]} />
          ))}
        </div>

        <h4 className={rotuloSecao}>Perícias</h4>
        <div className="mt-2 grid grid-cols-3 gap-x-4">
          {["Físicas", "Combate", "Mentais"].map((k) => (
            <Numero key={k} rotulo={k} valor={bonus.pericias} />
          ))}
        </div>
        <p className="mt-4 flex justify-between gap-3 border-t border-wi-line pt-3 text-base">
          Rastrear <b className="font-medium text-[var(--ac-p)]">Privilegiado sempre</b>
        </p>
      </div>
    </section>
  );
}

// `antes`: Vampiros antes da subida de nível (null = sem aviso). Serve para desfazer um registro errado.
function Cacadas({ cacas, nivel, antes, setAntes, editavel, alterar }) {
  function mudar(chave, novo) {
    const valor = Math.max(0, novo);
    const aumentou = valor > (cacas[chave] ?? 0);
    alterar(`abates.${chave}`, valor);
    // Regra: no nível 0, um Vampiro morto leva a Marca ao nível 1 na hora.
    const subiu = chave === "vampiros" && aumentou && nivel === 0;
    if (subiu) alterar("marca.nivel", 1);
    // Outra mudança nos Vampiros encerra o aviso: "Desfazer" só desfaz o registro que subiu o nível.
    if (chave === "vampiros") setAntes(subiu ? (cacas.vampiros ?? 0) : null);
  }

  function desfazer() {
    alterar("abates.vampiros", antes);
    alterar("marca.nivel", 0);
    setAntes(null);
  }

  return (
    <Painel titulo="Caçadas">
      <div className="mb-2 flex items-end justify-between border-b border-wi-ink pb-2">
        <span className="text-base">EH conquistado</span>
        <b className="font-wi-display text-3xl font-normal leading-none tracking-titulo text-[var(--ac-p)]">{ehDasCacas(cacas)}</b>
      </div>

      {antes !== null && nivel === 1 && (
        <div role="status" className="my-3 flex flex-wrap items-center justify-between gap-2 bg-[var(--ac-p)] px-3 py-2 text-base text-wi-bone">
          <span>A Marca subiu para o nível 1.</span>
          <button type="button" onClick={desfazer} className="min-h-11 px-2 font-mono text-xs uppercase tracking-rotulo underline underline-offset-4">
            Desfazer
          </button>
        </div>
      )}

      {PRESAS.map(({ chave, nome, eh }) => {
        const n = cacas[chave] ?? 0;
        return (
          <div key={chave} className="flex min-h-12 items-center gap-2 border-b border-wi-line py-1 text-base">
            <span className="min-w-0 flex-1 leading-tight">
              {nome} <small className="block font-mono text-xs text-wi-graphite">{eh} EH cada</small>
            </span>
            {editavel ? (
              <>
                <BotaoPasso rotulo={`Tirar ${nome}`} desabilitado={n <= 0} onClick={() => mudar(chave, n - 1)}>
                  −
                </BotaoPasso>
                <CampoNumero valor={n} max={999} rotulo={nome} onConfirmar={(v) => mudar(chave, v)} className="w-10" />
                <BotaoPasso rotulo={`Registrar ${nome}`} desabilitado={n >= 999} onClick={() => mudar(chave, n + 1)}>
                  +
                </BotaoPasso>
              </>
            ) : (
              <b className="font-mono text-base font-medium">{n}</b>
            )}
          </div>
        );
      })}
    </Painel>
  );
}

function Regeneracao({ ficha, calc, editavel, alterar }) {
  const restam = ficha.estado.marca?.regeneracao ?? 0; // turnos que faltam (0 = parada)
  const { PV = 0, PE = 0 } = ficha.estado.atuais ?? {};
  const { fome = 0, sede = 0 } = ficha.estado.contadores ?? {};
  const pvMax = calc.derivados.PV;
  const passados = restam ? REGENERACAO.turnos - restam : 0;
  const semPE = PE < REGENERACAO.custoPE;

  function ativar() {
    alterar("atuais.PE", PE - REGENERACAO.custoPE);
    alterar("marca.regeneracao", REGENERACAO.turnos);
  }

  function turno() {
    if (PV < pvMax) alterar("atuais.PV", Math.min(pvMax, PV + REGENERACAO.curaPorTurno));
    alterar("marca.regeneracao", restam - 1);
    if (restam === 1) {
      alterar("contadores.fome", fome + 1);
      alterar("contadores.sede", sede + 1);
    }
  }

  return (
    <Painel titulo="Regeneração">
      <dl className="grid grid-cols-3 gap-3 border-b border-wi-line pb-3">
        {[["Custo", `${REGENERACAO.custoPE} PE`], ["Ação", "Bônus"], ["Cura", "1 PV/turno"]].map(([k, v]) => (
          <div key={k}>
            <dt className="font-mono text-xs uppercase tracking-rotulo text-wi-graphite">{k}</dt>
            <dd className="text-base">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid grid-cols-10 gap-[3px]" role="img" aria-label={restam ? `Turno ${passados} de ${REGENERACAO.turnos}` : "Regeneração parada"}>
        {Array.from({ length: REGENERACAO.turnos }, (_, i) => (
          <span
            key={i}
            className={`flex h-8 items-center justify-center border font-mono text-xs ${
              i < passados ? "border-[var(--ac-p)] bg-[var(--ac-p)] text-wi-bone" : "border-wi-ink text-wi-graphite"
            }`}
          >
            {i + 1}
          </span>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {editavel &&
          (restam ? (
            <button type="button" onClick={turno} className={`${botao} ${botaoAtivo}`}>
              Próximo turno
            </button>
          ) : (
            <button type="button" onClick={ativar} disabled={semPE} className={`${botao} ${botaoAtivo}`}>
              Ativar por {REGENERACAO.custoPE} PE
            </button>
          ))}
        <span className="font-mono text-sm">
          PV {PV} / {pvMax} · PE {PE} / {calc.derivados.PE}
        </span>
      </div>
      <p className={`mt-3 text-sm ${semPE && !restam ? "text-wi-blood" : "text-wi-graphite"}`}>
        {semPE && !restam ? `Faltam ${REGENERACAO.custoPE - PE} PE para ativar.` : "No fim: +1 Fome e +1 Sede."}
      </p>
    </Painel>
  );
}

function Runa({ nome, aoRemover }) {
  const desenho = desenhoDaRuna(nome);
  return (
    <li className="relative flex min-h-36 w-28 flex-col items-center justify-between bg-wi-ink px-2 pb-2 pt-4 text-center text-wi-bone">
      {desenho ? (
        <svg viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true" className={`h-16 ${desenho.invertida ? "rotate-180" : ""}`}>
          <path d={desenho.d} />
        </svg>
      ) : (
        <span aria-hidden="true" className="h-16" />
      )}
      <span className="line-clamp-2 w-full text-sm leading-tight [overflow-wrap:anywhere]">{nome}</span>
      {aoRemover && (
        <button type="button" onClick={aoRemover} aria-label={`Remover ${nome}`} className="absolute right-0 top-0 flex h-11 w-11 items-start justify-end p-2 text-wi-ash hover:text-wi-bone">
          <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
        </button>
      )}
    </li>
  );
}

// Mesmo limite do servidor: com mais que isso o PATCH responde 400.
const MAXIMO_RUNAS = 50;

function Runas({ runas, editavel, alterar }) {
  const [texto, setTexto] = useState("");
  const cheio = runas.length >= MAXIMO_RUNAS;

  function adicionar(e) {
    e.preventDefault();
    const nome = texto.trim();
    if (!nome || cheio) return;
    alterar("marca.runas", [...runas, nome]);
    setTexto("");
  }

  return (
    <Painel titulo="Runas">
      {runas.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {runas.map((r, i) => (
            <Runa key={`${r}-${i}`} nome={r} aoRemover={editavel && (() => alterar("marca.runas", runas.filter((_, j) => j !== i)))} />
          ))}
        </ul>
      ) : (
        <p className="py-2 text-base italic text-wi-graphite">Nenhuma runa.</p>
      )}
      {editavel && cheio && <p className="mt-4 text-sm text-wi-graphite">Limite de {MAXIMO_RUNAS} runas.</p>}
      {editavel && !cheio && (
        <form onSubmit={adicionar} className="mt-4 flex items-end gap-3">
          <label className="min-w-0 flex-1">
            <span className="font-mono text-xs uppercase tracking-rotulo text-wi-graphite">Nova runa</span>
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={40}
              autoComplete="off"
              className="min-h-11 w-full border-b border-wi-steel bg-transparent text-base text-wi-ink outline-none focus:border-[var(--ac-p)]"
            />
          </label>
          <button type="submit" disabled={!texto.trim()} className={botao}>
            Gravar
          </button>
        </form>
      )}
    </Painel>
  );
}

function UltimaCacada({ nivel }) {
  const ativa = nivel >= 1;
  return (
    <Painel titulo="A Última Caçada">
      {ativa ? (
        <p className="text-base">
          Se uma criatura da noite matar você, você a atormenta até o fim dela.
        </p>
      ) : (
        <p className="text-base italic text-wi-graphite">Desperta no nível 1.</p>
      )}
    </Painel>
  );
}

export default function AbaMarca({ ficha, calc, editavel, alterar }) {
  const nivel = nivelDaMarca(ficha.estado);
  const marca = ficha.estado.marca ?? {};
  const [antes, setAntes] = useState(null);

  // Corrigir o nível à mão também encerra o aviso de subida.
  function corrigirNivel(campo, valor) {
    alterar(campo, valor);
    setAntes(null);
  }

  return (
    <div className="grid gap-4">
      <h2 className="sr-only">A Marca</h2>
      <Nivel nivel={nivel} editavel={editavel} alterar={corrigirNivel} />
      {/* Duas colunas independentes: um card alto não abre vão ao lado. */}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="grid gap-4">
          <Cacadas cacas={ficha.estado.abates ?? {}} nivel={nivel} antes={antes} setAntes={setAntes} editavel={editavel} alterar={alterar} />
          <UltimaCacada nivel={nivel} />
        </div>
        <div className="grid gap-4">
          <Regeneracao ficha={ficha} calc={calc} editavel={editavel} alterar={alterar} />
          <Runas runas={marca.runas ?? []} editavel={editavel} alterar={alterar} />
        </div>
      </div>
    </div>
  );
}
