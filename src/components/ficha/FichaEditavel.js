"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { acentoDaRaca } from "@/lib/ficha-visual";
import { normalizarRaca } from "@/lib/warif";
import AcentoDaPagina from "./AcentoDaPagina";
import AbaHabilidades from "./AbaHabilidades";
import AbaMarca from "./AbaMarca";
import AbaVampirismo from "./AbaVampirismo";
import AbasFicha, { NOMES_RACA, RACAS_COM_ABA } from "./AbasFicha";
import ArquivarFicha from "./ArquivarFicha";
import CabecalhoFicha from "./CabecalhoFicha";
import CardAtributos from "./CardAtributos";
import CardEstado from "./CardEstado";
import CardEvolucao from "./CardEvolucao";
import CardPericias from "./CardPericias";
import CardCondicoes from "./CardCondicoes";
import LayoutFicha from "./LayoutFicha";
import TransicaoDigital from "./TransicaoDigital";
import TransicaoMarca from "./TransicaoMarca";
import TransicaoSangue from "./TransicaoSangue";
import { useFichaAutosave } from "./useFichaAutosave";

// Texto secundário da barra de cima: cinza normal, mais claro na aba da raça (fundo tingido).
const textoSecundario = "font-mono text-xs uppercase tracking-rotulo text-wi-ash aba-raca:text-wi-fog";

const TEXTO_STATUS = {
  salvo: "Salvo",
  pendente: "Alterações pendentes…",
  salvando: "Salvando…",
  erro: "Não salvo",
};

export default function FichaEditavel({ campanhaId, fichaInicial, sistema, editavel, avisoMestre }) {
  const { ficha, calc, status, erro, alterar } = useFichaAutosave({
    campanhaId,
    fichaId: fichaInicial.id,
    fichaInicial,
    sistema,
    editavel,
  });

  const acento = acentoDaRaca(ficha.raca);

  // Aba aberta. Se a raça mudar e a aba da raça deixar de existir, volta para a Ficha Geral.
  // Cada raça com aba tem o seu conteúdo e a sua transição de entrada.
  const [AbaDaRaca, TransicaoDaRaca] = ficha.raca === "CACADOR" ? [AbaMarca, TransicaoMarca] : [AbaVampirismo, TransicaoSangue];
  // O Humano não tem aba de raça: a dele é Habilidades, que por isso ganha a cor e a transição.
  const humano = normalizarRaca(ficha.raca) === "HUMANO";
  const Transicao = humano ? TransicaoDigital : TransicaoDaRaca;
  const [aba, setAba] = useState("geral");
  const abaAtual = aba === "raca" && !RACAS_COM_ABA.includes(ficha.raca) ? "geral" : aba;
  const especial = (destino) => destino === "raca" || (humano && destino === "habilidades");
  const nomeDaAba = humano ? "Habilidades" : NOMES_RACA[ficha.raca];

  // Transição ao entrar na aba especial da raça: { x, y } = ponto da tela onde ela nasce.
  const [transicao, setTransicao] = useState(null);

  // Troca a aba e volta ao topo: no celular o botão das abas acompanha a rolagem.
  function mostrarAba(destino) {
    setAba(destino);
    window.scrollTo(0, 0);
  }

  function trocarAba(destino, evento) {
    if (transicao) return; // ignora cliques enquanto a transição ainda cobre a tela
    if (!especial(destino) || abaAtual === destino) {
      mostrarAba(destino);
      return;
    }
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (semMovimento || !evento) {
      mostrarAba(destino);
      return;
    }
    let x = evento.clientX;
    let y = evento.clientY;
    // Ativada pelo teclado (Enter/Espaço) não tem posição de mouse: usa o centro do botão.
    if (!x && !y) {
      const r = evento.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    setTransicao({ x, y, destino });
  }

  // Olfato é exclusivo de Lobisomem: para as outras raças a perícia não aparece.
  const pericias = useMemo(
    () => calc.pericias.filter((p) => p.nome !== "Olfato" || ficha.raca === "LOBISOMEM"),
    [calc.pericias, ficha.raca],
  );

  return (
    <div className="grid gap-4" style={{ "--ac-t": acento.t, "--ac-p": acento.p, "--ac-l": acento.l }}>
      <AcentoDaPagina t={acento.t} p={acento.p} abaNome={especial(abaAtual) ? nomeDaAba : null} />

      {transicao && (
        <Transicao
          x={transicao.x}
          y={transicao.y}
          onCobrir={() => mostrarAba(transicao.destino)}
          onFim={() => setTransicao(null)}
        />
      )}

      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/campanhas/${campanhaId}/fichas`}
          className={`${textoSecundario} inline-flex min-h-11 items-center hover:text-wi-bone aba-raca:hover:text-wi-bone`}
        >
          ← Fichas
        </Link>
        {editavel && (
          <div className="flex items-center gap-3">
            <span
              role="status"
              aria-live="polite"
              className={
                status === "erro"
                  ? "font-mono text-xs uppercase tracking-rotulo text-wi-alert"
                  : textoSecundario
              }
            >
              {TEXTO_STATUS[status]}
            </span>
            <ArquivarFicha
              campanhaId={campanhaId}
              fichaId={ficha.id}
              nome={ficha.nome}
              className={`${textoSecundario} min-h-11 hover:text-wi-alert aba-raca:hover:text-wi-alert`}
            />
          </div>
        )}
      </div>

      {avisoMestre && (
        <div className="bg-wi-blood px-3 py-2 text-center font-mono text-xs uppercase tracking-rotulo text-wi-bone">
          Visão de Mestre · somente leitura · alterações devem ser combinadas com o jogador
        </div>
      )}

      {editavel && ficha.estado.criacao && !ficha.estado.criacao.concluida && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-wi-alert px-3 py-2 text-sm text-wi-bone">
          <span>Criação não concluída: atributos e perícias ainda não foram distribuídos.</span>
          <Link
            href={`/campanhas/${campanhaId}/fichas/${ficha.id}/criar`}
            className="border border-wi-bone min-h-11 inline-flex items-center px-3 font-mono text-xs uppercase tracking-rotulo hover:bg-wi-bone hover:text-wi-ink"
          >
            Continuar criação
          </Link>
          <ArquivarFicha
            campanhaId={campanhaId}
            fichaId={ficha.id}
            nome={ficha.nome}
            rotulo="Descartar"
            className="border border-wi-steel min-h-11 inline-flex items-center px-3 font-mono text-xs uppercase tracking-rotulo text-wi-ash hover:border-wi-alert hover:text-wi-alert"
          />
        </div>
      )}

      {erro && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 border border-wi-alert px-3 py-2 text-sm text-wi-alert">
          <span>{erro.mensagem} A ficha voltou ao último estado salvo.</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="border border-wi-alert min-h-11 inline-flex items-center px-3 font-mono text-xs uppercase tracking-rotulo hover:bg-wi-alert hover:text-wi-ink"
          >
            Recarregar
          </button>
        </div>
      )}

      <AbasFicha raca={ficha.raca} ativa={abaAtual} onTrocar={trocarAba} />

      <CabecalhoFicha ficha={ficha} editavel={editavel} alterar={alterar} />

      {(calc.colapso?.ativo || calc.mumificado || calc.linhagemNaoImplementada) && (
        <div className="border border-wi-alert px-3 py-2 text-sm text-wi-alert">
          {calc.colapso?.ativo && <p>Colapso Mágico ativo.</p>}
          {calc.mumificado && <p>Mumificado: efeitos de Sangria aplicados.</p>}
          {calc.linhagemNaoImplementada && (
            <p>Linhagem Verdadeira ainda não tem efeito calculado nesta versão.</p>
          )}
        </div>
      )}

      {abaAtual === "raca" && <AbaDaRaca ficha={ficha} calc={calc} editavel={editavel} alterar={alterar} />}
      {abaAtual === "habilidades" && (
        <AbaHabilidades ficha={ficha} calc={calc} pericias={pericias} editavel={editavel} alterar={alterar} />
      )}
      {abaAtual === "geral" && (
        <LayoutFicha
          principal={
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <CardAtributos
                  base={ficha.estado.atributos}
                  efetivos={calc.atributos}
                  raca={ficha.raca}
                  editavel={editavel}
                  alterar={alterar}
                />
                <CardEstado
                  atuais={ficha.estado.atuais}
                  derivados={calc.derivados}
                  editavel={editavel}
                  alterar={alterar}
                />
              </div>
              <CardPericias pericias={pericias} editavel={editavel} alterar={alterar} />
              <CardEvolucao ficha={ficha} sistema={sistema} />
            </>
          }
          condicoes={
            <CardCondicoes
              estado={ficha.estado}
              raca={ficha.raca}
              estagios={sistema.estagiosSanidade}
              colapsoAtivo={calc.colapso?.ativo ?? !!ficha.estado.flags?.colapsoMagico}
              editavel={editavel}
              alterar={alterar}
            />
          }
        />
      )}
    </div>
  );
}