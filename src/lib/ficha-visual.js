// Cores de destaque por raça (vêm do mock da ficha).

import { RACAS } from "./fichas";
import { normalizarRaca } from "./warif/raca";

// t = cor sobre fundo escuro (títulos, linhas), p = cor sobre o papel (números, botões marcados),
// l = texto pequeno sobre fundo escuro (só muda onde o t não chega a 4,5:1 de contraste).
// Humano (e raça nula, que vale como Humano) usa a cor padrão.
const PADRAO = { t: "#D8D4C6", p: "#2A2A27", l: "#D8D4C6" };

const ACENTOS = {
  CACADOR: { t: "#9A9DA0", p: "#5E6164", l: "#9A9DA0" },
  BRUXO: { t: "#9468CC", p: "#6E3FA3", l: "#A884DA" },
  VAMPIRO: { t: "#B8302A", p: "#9C1E1E", l: "#E0625A" },
  LOBISOMEM: { t: "#D4A63A", p: "#8A6410", l: "#D4A63A" },
  VIAJANTE: { t: "#7FA07B", p: "#4F6B4C", l: "#7FA07B" },
};

export function acentoDaRaca(raca) {
  return ACENTOS[normalizarRaca(raca)] ?? PADRAO;
}

/** Raças com a cor de cada uma, no formato do componente Seletor. */
export const RACAS_COM_COR = RACAS.map((r) => ({ ...r, cor: acentoDaRaca(r.valor) }));

export const NOMES_ATRIBUTOS = {
  FOR: "Força",
  CON: "Constituição",
  TAM: "Tamanho",
  DES: "Destreza",
  APA: "Aparência",
  INT: "Inteligência",
  POD: "Poder",
  EDU: "Educação",
};

export const EFEITOS_SANIDADE = {
  PLENITUDE: "POD +10 · Mentais e Interpessoais +10%",
  ESTADO_DE_APRECO: "POD +10 · Mentais e Interpessoais +10%",
  MENTE_SA: "sem efeitos",
  ESTRESSE_LEVE: "DES −5 · POD −5 · Interpessoais −10%",
  ALERTA_VERMELHO:
    "DES −10 · APA −5 · POD −5 · Mentais e Interpessoais −15% · Combate e Físicas de precisão −10%",
  ESTADO_CRITICO:
    "CON −10 · DES −10 · APA −10 · POD −15 · Mentais e Interpessoais −20% · Físicas e Combate −10%",
  COLAPSO_MENTAL: "CON −10 · DES −15 · APA −15 · POD −25 · todas as perícias −20%",
  INFERNO: "igual a Colapso Mental",
};

export function formatarMetros(m) {
  return `${String(m).replace(".", ",")} m`;
}