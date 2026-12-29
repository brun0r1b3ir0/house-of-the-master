"use client";

import { useState } from "react";
import { MAXIMO_NOME, MAXIMO_TEXTO } from "@/lib/itens-habilidade";
import { EH_POR_FALHA, GRAUS, aprimorar, degradar } from "@/lib/warif";
import Janela from "@/components/ui/Janela";
import Seletor from "@/components/ui/Seletor";

const rotulo = "block font-mono text-xs uppercase tracking-rotulo text-wi-graphite";
const campo = "mt-1 min-h-11 w-full border-b border-wi-steel bg-transparent text-base text-wi-ink outline-none focus:border-[var(--ac-p)]";
const acao = "min-h-11 border px-4 font-mono text-xs uppercase tracking-rotulo transition-colors disabled:cursor-not-allowed disabled:opacity-40";
const secundaria = `${acao} border-wi-ink hover:bg-wi-ink hover:text-wi-bone`;
const primaria = `${acao} border-[var(--ac-p)] bg-[var(--ac-p)] text-wi-bone enabled:hover:border-wi-ink enabled:hover:bg-wi-ink`;
const perigo = `${acao} border-wi-blood bg-wi-blood text-wi-bone hover:opacity-85`;

const comSinal = (n) => (n < 0 ? `−${-n}` : String(n));

function Rodape({ aoFechar, children }) {
  return (
    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <button type="button" onClick={aoFechar} className={secundaria}>
        Cancelar
      </button>
      {children}
    </div>
  );
}

// Grupo de opções com rádio de verdade por baixo: setas do teclado funcionam sozinhas.
function Opcoes({ legenda, nome, opcoes, valor, onEscolher, className }) {
  return (
    <fieldset className="mt-5">
      <legend className={rotulo}>{legenda}</legend>
      <div className={`mt-1.5 grid gap-1.5 ${className}`}>
        {opcoes.map((o) => (
          <label
            key={o.valor}
            className={`flex min-h-11 flex-col justify-center border border-wi-ink px-3 py-1.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${
              o.desabilitada ? "cursor-not-allowed border-wi-line text-wi-graphite" : "cursor-pointer has-checked:border-[var(--ac-p)] has-checked:bg-[var(--ac-p)] has-checked:text-wi-bone"
            }`}
          >
            <input
              type="radio"
              name={nome}
              value={o.valor}
              checked={valor === o.valor}
              disabled={o.desabilitada}
              onChange={() => onEscolher(o.valor)}
              className="sr-only"
            />
            <span className="text-base leading-tight">{o.rotulo}</span>
            {o.detalhe && <span className="font-mono text-xs">{o.detalhe}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Criar ou editar uma Habilidade ou Falha. Na edição o grau não muda: isso é Aprimorar e Degradar.
 * @param {{ tipo: "habilidade" | "falha", item?: object, bases?: { valor: string, rotulo: string, base: object }[], ehLivre?: number }} props
 */
export function FormItem({ tipo, item, bases, ehLivre, aoSalvar, aoFechar }) {
  const habilidade = tipo === "habilidade";
  const [nome, setNome] = useState(item?.nome ?? "");
  const [grau, setGrau] = useState(item?.grau ?? "GRAU_3");
  const [passiva, setPassiva] = useState(item?.passiva ?? false);
  const [base, setBase] = useState(item?.base ? `${item.base.tipo}:${item.base.nome}` : bases?.[0].valor);
  const [descricao, setDescricao] = useState(item?.descricao ?? "");
  const [efeito, setEfeito] = useState(item?.efeito ?? "");

  // O Único só existe por aprimoramento; Falhas não têm grau Único.
  const graus = GRAUS.filter((g) => g.chave !== "UNICO").map((g) => ({
    valor: g.chave,
    rotulo: g.nome,
    detalhe: habilidade ? `${g.eh} EH · mín. ${g.exige}` : `+${EH_POR_FALHA[g.chave]} EH`,
    desabilitada: habilidade && g.eh > ehLivre,
  }));

  function enviar(e) {
    e.preventDefault();
    if (!nome.trim()) return;
    const textos = { nome: nome.trim(), grau, descricao: descricao.trim(), efeito: efeito.trim() };
    aoSalvar(habilidade ? { ...textos, passiva, base: bases.find((b) => b.valor === base).base } : textos);
  }

  const titulo = habilidade ? (item ? "Editar Habilidade" : "Nova Habilidade") : item ? "Editar Falha" : "Nova Falha";

  return (
    <Janela titulo={titulo} aoFechar={aoFechar}>
      <form onSubmit={enviar}>
        <label className="mt-4 block">
          <span className={rotulo}>Nome</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={MAXIMO_NOME} autoComplete="off" autoFocus className={campo} />
        </label>
        {!item && <Opcoes legenda="Grau" nome="grau" opcoes={graus} valor={grau} onEscolher={setGrau} className="grid-cols-2" />}
        {habilidade && (
          <>
            <Opcoes
              legenda="Tipo"
              nome="tipo"
              opcoes={[
                { valor: "ativa", rotulo: "Ativa", detalhe: `${GRAUS.find((g) => g.chave === grau).pe} PE` },
                { valor: "passiva", rotulo: "Passiva", detalhe: "Sem PE, com teste" },
              ]}
              valor={passiva ? "passiva" : "ativa"}
              onEscolher={(v) => setPassiva(v === "passiva")}
              className="grid-cols-2"
            />
            <Seletor rotulo="Perícia ou atributo base" valor={base} opcoes={bases} onEscolher={setBase} className="mt-5" />
          </>
        )}
        <label className="mt-5 block">
          <span className={rotulo}>Descrição</span>
          <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={MAXIMO_TEXTO} rows={3} className={`${campo} py-2`} />
        </label>
        <label className="mt-5 block">
          <span className={rotulo}>Efeito</span>
          <textarea value={efeito} onChange={(e) => setEfeito(e.target.value)} maxLength={MAXIMO_TEXTO} rows={3} className={`${campo} py-2`} />
        </label>
        <Rodape aoFechar={aoFechar}>
          <button type="submit" disabled={!nome.trim()} className={primaria}>
            {item ? "Salvar" : "Adicionar"}
          </button>
        </Rodape>
      </form>
    </Janela>
  );
}

/** Aprimorar ou Degradar: escolhe o grau de destino e mostra o EH antes de confirmar. */
export function MudarGrau({ modo, item, raca, ehLivre, grauUnico, aoConfirmar, aoFechar }) {
  const subir = modo === "aprimorar";
  const posicao = GRAUS.findIndex((g) => g.chave === item.grau);
  const atual = GRAUS[posicao];
  // Até 2 graus acima de uma vez; para baixo, qualquer um.
  const destinos = (subir ? GRAUS.slice(posicao + 1, posicao + 3) : GRAUS.slice(0, posicao).reverse()).map((g) => {
    if (subir) {
      const r = aprimorar(item.grau, g.chave, { raca, ehLivre, grauUnico });
      return { valor: g.chave, rotulo: g.nome, detalhe: r.motivo ?? `Exige ${r.ehNecessario} EH livres · ocupa ${r.ehOcupado} · mín. ${g.exige}`, desabilitada: !r.pode };
    }
    const r = degradar(item.grau, g.chave, { raca });
    return { valor: g.chave, rotulo: g.nome, detalhe: `Devolve ${r.ehDevolvido} EH · ocupa ${g.eh}`, desabilitada: !r.pode };
  });
  const [grau, setGrau] = useState(destinos.find((d) => !d.desabilitada)?.valor ?? null);
  const novo = GRAUS.find((g) => g.chave === grau);

  return (
    <Janela titulo={subir ? "Aprimorar" : "Degradar"} aoFechar={aoFechar}>
      <p className="mt-2 text-base [overflow-wrap:anywhere]">
        <b className="font-medium">{item.nome}</b>, {atual.nome}, {atual.eh} EH
      </p>
      <Opcoes legenda="Novo grau" nome="novo-grau" opcoes={destinos} valor={grau} onEscolher={setGrau} />
      <p className="mt-4 flex justify-between border-t border-wi-line pt-3 text-base">
        EH livre
        <b className="font-mono text-sm font-medium">
          {comSinal(ehLivre)}
          {novo && ` → ${comSinal(ehLivre + atual.eh - novo.eh)}`}
        </b>
      </p>
      <Rodape aoFechar={aoFechar}>
        <button type="button" disabled={!grau} onClick={() => aoConfirmar(grau)} className={primaria}>
          {subir ? "Aprimorar" : "Degradar"}
        </button>
      </Rodape>
    </Janela>
  );
}

export function Remover({ item, ehLivre, ehDepois, aoConfirmar, aoFechar }) {
  return (
    <Janela titulo={`Remover ${item.nome}?`} aoFechar={aoFechar}>
      <p className="mt-2 text-base">A descrição e o efeito também são apagados.</p>
      <p className="mt-4 flex justify-between border-t border-wi-line pt-3 text-base">
        EH livre
        <b className={`font-mono text-sm font-medium ${ehDepois < 0 ? "text-wi-blood" : ""}`}>
          {comSinal(ehLivre)} → {comSinal(ehDepois)}
        </b>
      </p>
      <Rodape aoFechar={aoFechar}>
        <button type="button" onClick={aoConfirmar} className={perigo}>
          Remover
        </button>
      </Rodape>
    </Janela>
  );
}
