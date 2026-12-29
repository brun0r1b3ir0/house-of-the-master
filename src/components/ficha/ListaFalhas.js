"use client";

import { useState } from "react";
import { MAXIMO_ITENS, montarFalha } from "@/lib/itens-habilidade";
import { EH_POR_FALHA, GRAUS } from "@/lib/warif";
import ItemHabilidade from "./ItemHabilidade";
import { FormItem, Remover } from "./JanelasHabilidade";
import Painel, { botao } from "./Painel";

export default function ListaFalhas({ ficha, calc, editavel, alterar }) {
  const lista = ficha.estado.falhas ?? [];
  const { eh } = calc.habilidades;
  const [aberta, setAberta] = useState(null);
  const [janela, setJanela] = useState(null); // { tipo: "nova" | "editar" | "remover", item }
  // Lido aqui com `?.`: o React Compiler pode ler `janela.item` antes de a janela abrir.
  const emJanela = janela?.item;
  const fechar = () => setJanela(null);

  function salvar(dados) {
    const falha = montarFalha({ ...emJanela, ...dados });
    alterar(`falhas.${falha.id}`, falha);
    if (!emJanela) setAberta(falha.id);
    fechar();
  }

  return (
    <Painel
      titulo="Falhas"
      acao={
        editavel && (
          <button type="button" onClick={() => setJanela({ tipo: "nova" })} disabled={lista.length >= MAXIMO_ITENS} className={botao}>
            Nova Falha
          </button>
        )
      }
    >
      {lista.length === 0 ? (
        <p className="py-3 text-base italic text-wi-graphite">Nenhuma Falha.</p>
      ) : (
        <ul>
          {lista.map((f) => (
            <ItemHabilidade
              key={f.id}
              item={f}
              aberto={aberta === f.id}
              aoAlternar={() => setAberta(aberta === f.id ? null : f.id)}
              dados={
                <>
                  <span>{GRAUS.find((g) => g.chave === f.grau).nome}</span>
                  <span>+{EH_POR_FALHA[f.grau]} EH</span>
                </>
              }
              acoes={
                editavel && (
                  <>
                    <button type="button" onClick={() => setJanela({ tipo: "editar", item: f })} className={botao}>
                      Editar
                    </button>
                    <button type="button" onClick={() => setJanela({ tipo: "remover", item: f })} className={botao}>
                      Remover
                    </button>
                  </>
                )
              }
            />
          ))}
        </ul>
      )}

      {(janela?.tipo === "nova" || janela?.tipo === "editar") && (
        <FormItem tipo="falha" item={emJanela} aoSalvar={salvar} aoFechar={fechar} />
      )}
      {janela?.tipo === "remover" && (
        <Remover
          item={emJanela}
          ehLivre={eh.livre}
          ehDepois={eh.livre - EH_POR_FALHA[emJanela.grau]}
          aoConfirmar={() => {
            alterar(`falhas.${emJanela.id}`, null);
            fechar();
          }}
          aoFechar={fechar}
        />
      )}
    </Painel>
  );
}
