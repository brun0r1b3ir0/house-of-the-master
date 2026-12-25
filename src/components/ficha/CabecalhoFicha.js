"use client";

import { useState } from "react";
import { rotuloRaca } from "@/lib/fichas";
import Seletor, { MarcaCor } from "@/components/ui/Seletor";
import { RACAS_COM_COR, acentoDaRaca } from "@/lib/ficha-visual";
import { PAPEIS, nomePapel } from "@/lib/warif/marca";
import { normalizarRaca } from "@/lib/warif/raca";
import { CampoTexto } from "./controles";

// `aba-raca:` (variante definida no globals.css) clareia o rótulo quando a aba da raça está aberta.
const rotulo = "block font-mono text-xs uppercase tracking-rotulo text-wi-ash aba-raca:text-wi-fog";
const linha = "border-0 border-b border-wi-steel min-w-0 truncate bg-transparent min-h-11 py-2 font-wi-body text-base text-wi-bone outline-none focus:border-[var(--ac-t)] placeholder:text-wi-ash";

function Fixo({ rotuloCampo, valor }) {
  return (
    <div className="min-w-[150px]">
      <div className={rotulo}>{rotuloCampo}</div>
      <div className="border-b border-wi-steel min-h-11 py-2 font-wi-body text-base text-wi-bone">
        {valor || <span className="text-wi-ash">—</span>}
      </div>
    </div>
  );
}

// Título do Caçador, abaixo da raça: "Caçador: Rastreador". O papel é opcional.
// O app não limita a 3 Caçadores: quem controla isso é o Mestre da campanha.
const OPCOES_PAPEL = [...PAPEIS, { valor: "", rotulo: "Sem papel" }];

function TituloCacador({ papel, editavel, alterar }) {
  const nome = nomePapel(papel);
  const titulo = nome ? `Caçador: ${nome}` : "Sem papel";
  if (!editavel) return <p className="pt-2 font-wi-display text-lg tracking-titulo text-wi-bone">{titulo}</p>;
  return (
    <Seletor
      id="seletor-papel"
      tema="escuro"
      rotulo="Papel do Caçador"
      titulo={titulo}
      valor={papel ?? ""}
      opcoes={OPCOES_PAPEL}
      onEscolher={(v) => alterar("papelCacador", v || null)}
    />
  );
}

// Raça permanente: vampiro não volta a ser outra coisa (o backend também recusa a troca).
const RACA_PERMANENTE = "VAMPIRO";

// Campo de raça travado, para quem já é vampiro.
function RacaTravada({ valor }) {
  return (
    <div className="min-w-[150px]">
      <div className={rotulo}>Raça</div>
      <div className="flex items-center gap-2 border-b border-wi-steel min-h-11 py-2 font-wi-body text-base text-wi-bone">
        <MarcaCor cor={acentoDaRaca(valor)} />
        <span className="flex-1">{rotuloRaca(valor)}</span>
        <span
          title="A transformação em vampiro é permanente"
          className="font-mono text-xs uppercase tracking-rotulo text-wi-ash"
        >
          permanente
        </span>
      </div>
    </div>
  );
}

// Janela de confirmação da troca de raça. Esc ou clicar fora cancelam.
// `transformacao`: a escolha é Vampiro, então a janela avisa que não tem volta.
function ConfirmarTrocaDeRaca({ de, para, transformacao, aoConfirmar, aoCancelar }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={aoCancelar}
      onKeyDown={(e) => e.key === "Escape" && aoCancelar()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-troca-raca"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md border border-black bg-wi-paper p-5 text-wi-ink"
      >
        <h2 id="titulo-troca-raca" className="font-wi-display text-xl font-normal tracking-titulo">
          {transformacao ? "Transformar em vampiro?" : "Trocar de raça?"}
        </h2>
        <p className="mt-2 text-base">
          O personagem deixa de ser <b>{de}</b> e passa a ser <b>{para}</b>.
        </p>
        {transformacao ? (
          <div role="alert" className="mt-3 border border-wi-blood bg-wi-blood/10 px-3 py-2 text-sm">
            <b className="font-mono text-xs uppercase tracking-rotulo text-wi-blood">Não existe volta</b>
            <p className="mt-1">
              Ninguém deixa de ser vampiro. Depois de confirmar, o {de.toLowerCase()} que
              você conhecia morre, e a raça desta ficha nunca mais poderá ser trocada.
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-wi-graphite">
            Os bônus e as regras da raça atual deixam de valer, e os da nova valem na hora. A perícia Olfato só
            aparece para Lobisomem.
          </p>
        )}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={aoCancelar}
            className="border border-wi-ink min-h-11 px-3.5 font-mono text-xs uppercase tracking-rotulo transition-colors hover:bg-wi-ink hover:text-wi-bone"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={aoConfirmar}
            className="border border-wi-blood bg-wi-blood min-h-11 px-3.5 font-mono text-xs uppercase tracking-rotulo text-wi-bone transition-opacity hover:opacity-85"
          >
            {transformacao ? "Transformar em vampiro" : "Trocar raça"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CabecalhoFicha({ ficha, editavel, alterar }) {
  // Raça nula (ficha antiga) vale como Humano.
  const raca = normalizarRaca(ficha.raca);
  // Raça escolhida no seletor, esperando a confirmação.
  const [pendente, setPendente] = useState(null);

  // Nome longo usa letra menor, para caber na linha.
  const tamanhoNome = (ficha.nome?.length ?? 0) > 24 ? "min-h-11 text-2xl md:text-3xl" : "max-w-3xl text-nome";

  function confirmar() {
    alterar("raca", pendente);
    setPendente(null);
  }

  return (
    <header className="relative py-3">
      {editavel ? (
        <CampoTexto
          valor={ficha.nome}
          obrigatorio
          rotulo="Nome do personagem"
          onConfirmar={(v) => alterar("nome", v)}
          className={`${tamanhoNome} block w-full truncate border-0 border-b border-dashed border-wi-steel bg-transparent font-wi-display leading-none tracking-titulo text-wi-bone outline-none focus:border-[var(--ac-t)]`}
        />
      ) : (
        <h1 className={`${tamanhoNome} border-b border-dashed border-wi-steel font-wi-display leading-none tracking-titulo text-wi-bone`}>
          {ficha.nome}
        </h1>
      )}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-3">
        <Fixo rotuloCampo="Jogador" valor={ficha.tipo === "NPC" ? "NPC do Mestre" : ficha.donoNome} />

        {editavel ? (
          <>
            <label className="block min-w-[150px]">
              <span className={rotulo}>Ocupação</span>
              <CampoTexto
                valor={ficha.ocupacao}
                rotulo="Ocupação"
                placeholder="—"
                onConfirmar={(v) => alterar("ocupacao", v)}
                className={`${linha} block w-full`}
              />
            </label>
            {raca === RACA_PERMANENTE ? (
              <RacaTravada valor={raca} />
            ) : (
              <div className="min-w-[150px] sm:min-w-56">
                <Seletor
                  id="seletor-raca"
                  tema="escuro"
                  rotulo="Raça"
                  valor={raca}
                  opcoes={RACAS_COM_COR}
                  onEscolher={setPendente}
                />
                {raca === "CACADOR" && <TituloCacador papel={ficha.estado.papelCacador} editavel alterar={alterar} />}
              </div>
            )}
          </>
        ) : (
          <>
            <Fixo rotuloCampo="Ocupação" valor={ficha.ocupacao} />
            <div>
              <Fixo rotuloCampo="Raça" valor={rotuloRaca(raca)} />
              {raca === "CACADOR" && <TituloCacador papel={ficha.estado.papelCacador} />}
            </div>
          </>
        )}
      </div>

      {pendente !== null && (
        <ConfirmarTrocaDeRaca
          de={rotuloRaca(raca)}
          para={rotuloRaca(pendente)}
          transformacao={pendente === RACA_PERMANENTE}
          aoConfirmar={confirmar}
          aoCancelar={() => setPendente(null)}
        />
      )}
    </header>
  );
}