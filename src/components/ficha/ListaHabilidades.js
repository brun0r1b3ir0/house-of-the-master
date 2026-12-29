"use client";

import { useState } from "react";
import { NOMES_ATRIBUTOS } from "@/lib/ficha-visual";
import { MAXIMO_ITENS, montarHabilidade } from "@/lib/itens-habilidade";
import { GRAUS, custoPE, exigenciaDa, usaClasses } from "@/lib/warif";
import ItemHabilidade from "./ItemHabilidade";
import { FormItem, MudarGrau, Remover } from "./JanelasHabilidade";
import Painel, { botao, botaoAtivo } from "./Painel";

const grauDe = (chave) => GRAUS.find((g) => g.chave === chave);

export default function ListaHabilidades({ ficha, calc, pericias, editavel, alterar }) {
  const { habilidades: lista = [], atuais } = ficha.estado;
  const { eh, beneficios } = calc.habilidades;
  const PE = atuais?.PE ?? 0;
  const [aberta, setAberta] = useState(null); // id do item aberto
  const [janela, setJanela] = useState(null); // { tipo: "nova" | "editar" | "aprimorar" | "degradar" | "remover", item }
  const [uso, setUso] = useState(null); // último uso, para desfazer: { nome, antes, depois }

  const exigencia = (h) => exigenciaDa(h, { estado: ficha.estado, raca: ficha.raca, pericias: calc.pericias });
  const bases = [
    ...Object.entries(NOMES_ATRIBUTOS).map(([sigla, nome]) => ({ base: { tipo: "ATRIBUTO", nome: sigla }, nome })),
    ...pericias.map(({ nome }) => ({ base: { tipo: "PERICIA", nome }, nome })),
  ].map(({ base, nome }) => ({ base, valor: `${base.tipo}:${base.nome}`, rotulo: `${nome} · ${exigencia({ base }).valor}` }));

  // Só os campos do contrato vão para a API: qualquer outro daria 400.
  function gravar(item) {
    const h = montarHabilidade(item);
    alterar(`habilidades.${h.id}`, h);
    return h;
  }
  // Lido aqui com `?.`: o React Compiler pode ler `janela.item` antes de a janela abrir.
  const emJanela = janela?.item;
  const fechar = () => setJanela(null);

  function salvar(dados) {
    const h = gravar({ ...emJanela, ...dados });
    if (!emJanela) setAberta(h.id);
    fechar();
  }

  function usar(h) {
    const depois = PE - custoPE(h.grau);
    alterar("atuais.PE", depois);
    setUso({ nome: h.nome, antes: PE, depois });
  }

  const peAntes = uso?.antes; // `?.` pelo mesmo motivo de `emJanela`

  function desfazer() {
    alterar("atuais.PE", peAntes);
    setUso(null);
  }

  return (
    <Painel
      titulo="Habilidades"
      acao={
        editavel && (
          <button type="button" onClick={() => setJanela({ tipo: "nova" })} disabled={eh.livre < GRAUS[0].eh || lista.length >= MAXIMO_ITENS} className={botao}>
            Nova Habilidade
          </button>
        )
      }
    >
      <p className="border-b border-wi-ink pb-2 font-mono text-sm">
        PE {PE} / {calc.derivados.PE}
      </p>

      {/* O aviso some se o PE mudar por outro caminho: "Desfazer" só desfaz o último uso. */}
      {uso && uso.depois === PE && (
        <div role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 bg-[var(--ac-p)] px-3 py-1 text-base text-wi-bone">
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {uso.nome}: −{uso.antes - uso.depois} PE.
          </span>
          <button type="button" onClick={desfazer} className="min-h-11 px-2 font-mono text-xs uppercase tracking-rotulo underline underline-offset-4">
            Desfazer
          </button>
        </div>
      )}

      {lista.length === 0 ? (
        <p className="py-3 text-base italic text-wi-graphite">
          Nenhuma Habilidade.{editavel && eh.livre < GRAUS[0].eh && ` A menor ocupa ${GRAUS[0].eh} EH.`}
        </p>
      ) : (
        <ul>
          {lista.map((h) => {
            const grau = grauDe(h.grau);
            const { valor, exige, alcanca } = exigencia(h);
            const pe = custoPE(h.grau, h.passiva);
            return (
              <ItemHabilidade
                key={h.id}
                item={h}
                aberto={aberta === h.id}
                aoAlternar={() => setAberta(aberta === h.id ? null : h.id)}
                dados={
                  <>
                    <span>{grau.nome}</span>
                    <span>{h.passiva ? "Passiva" : "Ativa"}</span>
                    <span>{grau.eh} EH</span>
                    <span className={alcanca ? "" : "font-medium text-wi-blood"}>
                      {h.base.tipo === "ATRIBUTO" ? NOMES_ATRIBUTOS[h.base.nome] : h.base.nome} {valor ?? "—"}
                      {alcanca ? ` (mín. ${exige})` : `: exige ${exige}`}
                    </span>
                  </>
                }
                principal={
                  !h.passiva &&
                  (editavel ? (
                    <button
                      type="button"
                      onClick={() => usar(h)}
                      disabled={!alcanca || PE < pe}
                      aria-label={`Usar ${h.nome} por ${pe} PE`}
                      className={`${botao} ${botaoAtivo} w-full md:w-32`}
                    >
                      Usar · {pe} PE
                    </button>
                  ) : (
                    <span className="font-mono text-sm">{pe} PE</span>
                  ))
                }
                acoes={
                  editavel && (
                    <>
                      {usaClasses(ficha.raca) && (
                        <>
                          <button type="button" disabled={h.grau === "UNICO"} onClick={() => setJanela({ tipo: "aprimorar", item: h })} className={botao}>
                            Aprimorar
                          </button>
                          <button type="button" disabled={h.grau === "GRAU_3"} onClick={() => setJanela({ tipo: "degradar", item: h })} className={botao}>
                            Degradar
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => setJanela({ tipo: "editar", item: h })} className={botao}>
                        Editar
                      </button>
                      <button type="button" onClick={() => setJanela({ tipo: "remover", item: h })} className={botao}>
                        Remover
                      </button>
                    </>
                  )
                }
              />
            );
          })}
        </ul>
      )}

      {(janela?.tipo === "nova" || janela?.tipo === "editar") && (
        <FormItem tipo="habilidade" item={emJanela} bases={bases} ehLivre={eh.livre} aoSalvar={salvar} aoFechar={fechar} />
      )}
      {(janela?.tipo === "aprimorar" || janela?.tipo === "degradar") && (
        <MudarGrau
          modo={janela.tipo}
          item={emJanela}
          raca={ficha.raca}
          ehLivre={eh.livre}
          grauUnico={beneficios?.grauUnico}
          aoConfirmar={(grau) => {
            gravar({ ...emJanela, grau });
            fechar();
          }}
          aoFechar={fechar}
        />
      )}
      {janela?.tipo === "remover" && (
        <Remover
          item={emJanela}
          ehLivre={eh.livre}
          ehDepois={eh.livre + grauDe(emJanela.grau).eh}
          aoConfirmar={() => {
            alterar(`habilidades.${emJanela.id}`, null);
            fechar();
          }}
          aoFechar={fechar}
        />
      )}
    </Painel>
  );
}
