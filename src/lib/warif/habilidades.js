// EH (Espaços de Habilidade), Melhor do Mundo, Classes (Humano e Caçador), graus de
// Habilidade, Aprimorar e Degradar.
// Só cálculo: nada aqui grava na ficha. A futura aba Habilidades lê calcularHabilidades().
//
// Valor base de uma perícia = valorInicial + ganho (o `valor` do calcularFicha), sem
// nenhum modificador (raça, condições, Sanidade, Sangria, Verbena...). O ganhoTreino
// já está dentro do ganho.

import { CATEGORIAS, normalizarNome } from "./modificadores";
import { ehDasCacas } from "./marca";
import { normalizarRaca, pacoteMarca, pacoteRaca, pacoteRacaFixo } from "./raca";

// ---------------------------------------------------------------------------
// Perícia mágica
// ---------------------------------------------------------------------------

/**
 * Primórdios (categoria DESCONHECIDA) é mágica para TODAS as raças, inclusive Humano:
 * nunca dá EH e nunca é Melhor do Mundo. Também aparece como "Mágico" na ficha.
 */
export const PRIMORDIOS_MAGICA = true;

/**
 * Perícia "mágica" = a raça dá bônus nela só por ser daquela raça.
 * Derivado dos bônus FIXOS da raça (pacoteRacaFixo), não do estado do momento:
 * Alcateia inativa, Colapso Mágico etc. não mudam a resposta.
 *   Vampiro   -> Físicas e Combate
 *   Lobisomem -> Físicas, Combate e Lidar com Animais (o Olfato é Física)
 *   Caçador   -> Físicas, Combate e Mentais (Interpessoais não, desde 28/11)
 *   Humano, Bruxo, Viajante -> nenhuma
 *   Primórdios (sem categoria) -> mágica para qualquer raça (PRIMORDIOS_MAGICA)
 */
export function periciaEhMagica(nome, categoria, raca) {
  // Vale antes da raça: Primórdios é mágica para todas, mesmo as que não dão bônus nenhum.
  if (!CATEGORIAS.includes(categoria)) return PRIMORDIOS_MAGICA;
  const p = pacoteRacaFixo(normalizarRaca(raca));
  const cat = p.pericias[categoria];
  if (cat.soma > 0 || cat.somaPrecisao > 0) return true;
  return (p.periciasPorNome[normalizarNome(nome)] ?? 0) > 0;
}

// ---------------------------------------------------------------------------
// EH
// ---------------------------------------------------------------------------

/** Valor base mínimo para a perícia contar como "50+" (classes) e dar EH. */
export const LIMIAR_PERICIA = 50;
/** Valor base mínimo para Melhor do Mundo. */
export const LIMIAR_MELHOR_DO_MUNDO = 90;

/** EH de UMA perícia não mágica pelo valor base: 75+ → 3, 60+ → 2, 50+ → 1 (vale a maior faixa). */
export function ehDaPericia(valorBase) {
  if (valorBase >= 75) return 3;
  if (valorBase >= 60) return 2;
  if (valorBase >= LIMIAR_PERICIA) return 1;
  return 0;
}

/** EH que cada Falha DÁ, por grau. */
export const EH_POR_FALHA = { GRAU_3: 1, GRAU_2: 2, GRAU_1: 3, ESPECIAL: 5 };

/**
 * Graus de Habilidade, do menor ao maior.
 * eh = EH que ocupa · pe = custo da Ativa · horas = treino para aprender · exige = valor mínimo
 * na perícia ou atributo base. O Único só existe por aprimoramento de uma Especial.
 */
export const GRAUS = [
  { chave: "GRAU_3", nome: "Grau 3", eh: 3, pe: 4, horas: 18, exige: 30 },
  { chave: "GRAU_2", nome: "Grau 2", eh: 4, pe: 6, horas: 24, exige: 40 },
  { chave: "GRAU_1", nome: "Grau 1", eh: 5, pe: 8, horas: 32, exige: 50 },
  { chave: "ESPECIAL", nome: "Especial", eh: 7, pe: 12, horas: 48, exige: 60 },
  { chave: "UNICO", nome: "Único", eh: 10, pe: 16, horas: 72, exige: 70 },
];
const posicaoDoGrau = (grau) => GRAUS.findIndex((g) => g.chave === grau);

/** EH que cada Habilidade OCUPA, por grau. */
export const EH_POR_HABILIDADE = Object.fromEntries(GRAUS.map((g) => [g.chave, g.eh]));

/** Custo em PE para usar a Habilidade. Passiva não gasta PE. */
export const custoPE = (grau, passiva = false) => (passiva ? 0 : (GRAUS[posicaoDoGrau(grau)]?.pe ?? 0));

const somaPorGrau = (lista, tabela) => (lista ?? []).reduce((s, item) => s + (tabela[item?.grau] ?? 0), 0);

/**
 * @param {{ valor: number, magica: boolean }[]} pericias  perícias já calculadas (valor = base)
 * @param {{ grau: string }[]} [falhas]        ainda não existem na ficha: vazio por padrão
 * @param {{ grau: string }[]} [habilidades]   idem
 */
export function calcularEH(pericias, falhas = [], habilidades = []) {
  const dasPericias = (pericias ?? []).reduce((s, p) => s + (p.magica ? 0 : ehDaPericia(p.valor)), 0);
  const dasFalhas = somaPorGrau(falhas, EH_POR_FALHA);
  const total = dasPericias + dasFalhas;
  const ocupado = somaPorGrau(habilidades, EH_POR_HABILIDADE);
  return { pericias: dasPericias, falhas: dasFalhas, total, ocupado, livre: total - ocupado };
}

/** Melhor do Mundo: perícia NÃO mágica com valor base 90+. Efeito (só informação): Privilegiado sempre nela. */
export function ehMelhorDoMundo(pericia) {
  return !pericia.magica && pericia.valor >= LIMIAR_MELHOR_DO_MUNDO;
}

// ---------------------------------------------------------------------------
// Classes (Humano e Caçador)
// ---------------------------------------------------------------------------

// Recuperação de PE: SUBSTITUI a anterior (só informação: a ficha não tem relógio).
// PE máximo: o bônus de cada classe ACUMULA com o das classes abaixo dela.
// incrementoPE é o que a própria classe acrescenta (+1, +1, +1, +2);
// bonusPE é o total até ela (Profissional +1, Perito +2, Especialista +3, Extraordinário +5).
const TABELA = [
  {
    chave: "HABILIDOSO",
    nome: "Habilidoso",
    requisitos: { melhorDoMundo: 0, periciasAcima50: 10, eh: 14 },
    recuperacaoPE: "1 PE a cada 30 minutos",
    incrementoPE: 0,
    grauUnico: false,
    acoesBonus: 0,
  },
  {
    chave: "PROFISSIONAL",
    nome: "Profissional",
    requisitos: { melhorDoMundo: 0, periciasAcima50: 12, eh: 21 },
    recuperacaoPE: "3 PE por hora",
    incrementoPE: 1,
    grauUnico: false,
    acoesBonus: 0,
  },
  {
    chave: "PERITO",
    nome: "Perito",
    requisitos: { melhorDoMundo: 0, periciasAcima50: 14, eh: 28 },
    recuperacaoPE: "4 PE por hora",
    incrementoPE: 1,
    grauUnico: false,
    acoesBonus: 0,
  },
  {
    chave: "ESPECIALISTA",
    nome: "Especialista",
    requisitos: { melhorDoMundo: 1, periciasAcima50: 14, eh: 28 },
    recuperacaoPE: "6 PE por hora",
    incrementoPE: 1,
    grauUnico: true,
    acoesBonus: 0,
  },
  {
    chave: "EXTRAORDINARIO",
    nome: "Extraordinário",
    requisitos: { melhorDoMundo: 2, periciasAcima50: 17, eh: 35 },
    recuperacaoPE: "1 PE por turno",
    incrementoPE: 2,
    grauUnico: true,
    acoesBonus: 1,
  },
];

/** Classes em ordem crescente, com o bônus de PE máximo já acumulado (0, 0, 1, 2, 3, 5). */
export const CLASSES = TABELA.reduce((lista, c) => {
  const anterior = lista.at(-1)?.bonusPE ?? 0;
  lista.push(Object.freeze({ ...c, bonusPE: anterior + c.incrementoPE }));
  return lista;
}, []);

/** Humano sem classe. */
export const HUMANO_COMUM = Object.freeze({
  chave: "COMUM",
  nome: "Humano comum",
  requisitos: null,
  recuperacaoPE: "2 PE por hora",
  incrementoPE: 0,
  bonusPE: 0,
  grauUnico: false,
  acoesBonus: 0,
});

/** Caçador sem classe: mesma recuperação do Humano comum. */
export const CACADOR_SEM_CLASSE = Object.freeze({ ...HUMANO_COMUM, nome: "Sem Classe" });

/** Raças que usam as Classes e que podem Aprimorar e Degradar. */
export const usaClasses = (raca) => ["HUMANO", "CACADOR"].includes(normalizarRaca(raca));

const NOMES_REQUISITO = { melhorDoMundo: "Melhor do Mundo", periciasAcima50: "Perícias 50+", eh: "EH total" };

const atende = (classe, contagem) =>
  Object.entries(classe.requisitos).every(([req, minimo]) => contagem[req] >= minimo);

/**
 * Classe de um Humano ou Caçador: a mais alta cujos requisitos são todos atendidos.
 * Nenhuma: HUMANO_COMUM ou CACADOR_SEM_CLASSE. Outras raças: null.
 * @param {{ periciasAcima50: number, eh: number, melhorDoMundo: number }} contagem  eh = EH TOTAL
 */
export function classeHumana(raca, contagem) {
  if (!usaClasses(raca)) return null;
  const semClasse = normalizarRaca(raca) === "CACADOR" ? CACADOR_SEM_CLASSE : HUMANO_COMUM;
  return CLASSES.findLast((c) => atende(c, contagem)) ?? semClasse;
}

/**
 * A classe seguinte à atual e quanto falta em cada requisito (atual / necessário).
 * null para outras raças ou para quem já é Extraordinário.
 */
export function proximaClasse(raca, contagem) {
  const atual = classeHumana(raca, contagem);
  if (!atual) return null;
  const proxima = CLASSES[CLASSES.indexOf(atual) + 1]; // sem classe: indexOf = -1 → Habilidoso
  if (!proxima) return null;
  return {
    classe: proxima,
    requisitos: Object.entries(proxima.requisitos)
      .filter(([, necessario]) => necessario > 0)
      .map(([chave, necessario]) => ({
        chave,
        nome: NOMES_REQUISITO[chave],
        atual: contagem[chave],
        necessario,
        falta: Math.max(0, necessario - contagem[chave]),
        ok: contagem[chave] >= necessario,
      })),
  };
}

/** Benefícios efetivos da classe (null para outras raças). */
function beneficiosDa(classe) {
  if (!classe) return null;
  const { recuperacaoPE, bonusPE, grauUnico, acoesBonus } = classe;
  return { recuperacaoPE, bonusPE, grauUnico, acoesBonus };
}

/**
 * Tudo que a futura aba Habilidades precisa.
 * @param {{ nome: string, valor: number, magica: boolean }[]} pericias  perícias do calcularFicha
 * @param {string|null} raca
 * @param {{ falhas?: { grau: string }[], habilidades?: { grau: string }[], cacas?: object, nivelMarca?: number }} [extras]
 *   cacas e nivelMarca só valem para o Caçador
 */
export function calcularHabilidades(pericias, raca, { falhas = [], habilidades = [], cacas, nivelMarca = 0 } = {}) {
  const lista = pericias ?? [];
  // O Caçador não ganha EH por perícias: o dele vem das caçadas.
  const cacador = normalizarRaca(raca) === "CACADOR";
  const eh = calcularEH(cacador ? [] : lista, falhas, habilidades);
  if (cacador) {
    eh.cacas = ehDasCacas(cacas);
    eh.total += eh.cacas;
    eh.livre += eh.cacas;
  }
  const melhoresDoMundo = lista.filter(ehMelhorDoMundo).map((p) => p.nome);
  // Requisito de 50+: perícia mágica não conta. Exceção: o Caçador conta todas, já com o bônus
  // da Marca. Condições e outros efeitos externos nunca entram (46 no nível 0 vale 51).
  const marca = cacador ? pacoteMarca(nivelMarca).pericias : null;
  const contaPara50 = (p) =>
    cacador ? p.valor + (marca[p.categoria]?.soma ?? 0) >= LIMIAR_PERICIA : !p.magica && p.valor >= LIMIAR_PERICIA;
  const periciasAcima50 = lista.filter(contaPara50).length;
  const contagem = { periciasAcima50, eh: eh.total, melhorDoMundo: melhoresDoMundo.length };
  const classe = classeHumana(raca, contagem);

  return {
    eh,
    melhoresDoMundo,
    periciasAcima50,
    classe,
    beneficios: beneficiosDa(classe),
    proxima: proximaClasse(raca, contagem),
  };
}

// ---------------------------------------------------------------------------
// Valor mínimo exigido pela Habilidade
// ---------------------------------------------------------------------------

/**
 * A perícia ou o atributo base alcança o valor exigido pelo grau?
 * Conta o valor da ficha MAIS o bônus de raça, em qualquer raça (decidido em 25/12).
 * Sanidade, Exaustão, Sangria e outros efeitos temporários não entram: regra em aberto.
 * @param {{ grau: string, base: { tipo: "PERICIA"|"ATRIBUTO", nome: string } }} habilidade
 * @param {{ estado: object, raca: string|null, pericias: { nome: string, categoria: string, valor: number }[] }} ficha
 *   pericias = as do calcularFicha
 * @returns {{ valor: number|null, exige: number, alcanca: boolean }}  valor null = a base não existe na ficha
 */
export function exigenciaDa(habilidade, { estado, raca, pericias }) {
  const { tipo, nome } = habilidade.base ?? {};
  const { pacote } = pacoteRaca(estado, normalizarRaca(raca));
  let valor = null;
  if (tipo === "ATRIBUTO") {
    const bonus = Math.max(0, pacote.atributos[nome]?.soma ?? 0);
    valor = pacote.fixos[nome] ?? (estado?.atributos?.[nome] ?? 0) + bonus;
  } else {
    const p = (pericias ?? []).find((x) => x.nome === nome);
    const daCategoria = Math.max(0, pacote.pericias[p?.categoria]?.soma ?? 0);
    if (p) valor = p.valor + daCategoria + (pacote.periciasPorNome[normalizarNome(nome)] ?? 0);
  }
  const exige = GRAUS[posicaoDoGrau(habilidade.grau)]?.exige ?? 0;
  return { valor, exige, alcanca: valor !== null && valor >= exige };
}

// ---------------------------------------------------------------------------
// Aprimorar e Degradar (Humano e Caçador)
// ---------------------------------------------------------------------------

/** No máximo 2 graus acima de uma vez. */
const SALTO_MAXIMO = 2;
const metadeDe = (n) => Math.max(1, Math.floor(n / 2));

/**
 * Pode aprimorar a Habilidade de um grau para outro? Exige LIVRES metade do EH do grau de destino
 * e metade do tempo de treino (Caçador: instantâneo). Depois ela ocupa o EH da tabela do novo grau.
 * @param {string} de    grau atual
 * @param {string} para  grau desejado
 * @param {{ raca: string|null, ehLivre: number, grauUnico?: boolean }} ficha
 *   grauUnico = beneficios.grauUnico da classe (Especialista ou superior)
 * @returns {{ pode: boolean, motivo: string|null, ehNecessario: number, horas: number, ehOcupado: number }}
 */
export function aprimorar(de, para, { raca, ehLivre, grauUnico = false }) {
  const origem = posicaoDoGrau(de);
  const destino = posicaoDoGrau(para);
  const grau = GRAUS[destino];
  const ehNecessario = grau ? metadeDe(grau.eh) : 0;
  const horas = !grau || normalizarRaca(raca) === "CACADOR" ? 0 : metadeDe(grau.horas);

  let motivo = null;
  if (!usaClasses(raca)) motivo = "Só Humanos e Caçadores aprimoram Habilidades.";
  else if (origem < 0 || destino <= origem) motivo = "Escolha um grau maior que o atual.";
  else if (para === "UNICO" && de !== "ESPECIAL") motivo = "Só uma Habilidade Especial chega ao grau Único.";
  else if (para === "UNICO" && !grauUnico) motivo = "O grau Único exige a Classe Especialista ou superior.";
  else if (destino - origem > SALTO_MAXIMO) motivo = `No máximo ${SALTO_MAXIMO} graus de uma vez.`;
  else if (ehLivre < ehNecessario) motivo = `Precisa de ${ehNecessario} EH livres.`;

  return { pode: motivo === null, motivo, ehNecessario, horas, ehOcupado: grau?.eh ?? 0 };
}

/**
 * Degradar devolve na hora a diferença de EH entre os graus, sem tempo de treino.
 * @returns {{ pode: boolean, motivo: string|null, ehDevolvido: number }}
 */
export function degradar(de, para, { raca }) {
  const origem = posicaoDoGrau(de);
  const destino = posicaoDoGrau(para);
  let motivo = null;
  if (!usaClasses(raca)) motivo = "Só Humanos e Caçadores degradam Habilidades.";
  else if (destino < 0 || destino >= origem) motivo = "Escolha um grau menor que o atual.";
  return { pode: motivo === null, motivo, ehDevolvido: motivo ? 0 : GRAUS[origem].eh - GRAUS[destino].eh };
}
