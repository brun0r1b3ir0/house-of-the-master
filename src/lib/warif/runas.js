// Desenho das 24 runas do Futhark antigo, num quadro de 10 × 16.
const RUNAS = {
  fehu: "M2 15V1M2 6L9 1M2 10L9 5",
  uruz: "M2 15V1L8 6V15",
  thurisaz: "M3 15V1M3 4L8 8L3 12",
  ansuz: "M3 15V1L8 5M3 6L8 10",
  raidho: "M2 15V1L8 4L3 8L8 15",
  kenaz: "M8 2L2 8L8 14",
  gebo: "M1 2L9 14M9 2L1 14",
  wunjo: "M3 15V1L8 4.5L3 8",
  hagalaz: "M2 1V15M8 1V15M2 6L8 10",
  nauthiz: "M5 1V15M2 6L8 10",
  isa: "M5 1V15",
  jera: "M5 2L1 6L5 10M5 6L9 10L5 14",
  eihwaz: "M2 12L5 15V1L8 4",
  perthro: "M8 3L6 5.5L2 1V15L6 10.5L8 13",
  algiz: "M5 15V1M1 2L5 7L9 2",
  sowilo: "M8 1L3 5.5L7 10L2 15",
  tiwaz: "M5 15V1M1 5L5 1L9 5",
  berkano: "M2 1V15M2 1L8 4.5L2 8L8 11.5L2 15",
  ehwaz: "M1 15V1L5 6L9 1V15",
  mannaz: "M1 15V1L9 8M9 15V1L1 8",
  laguz: "M3 15V1L8 5",
  ingwaz: "M5 2L9 8L5 14L1 8Z",
  dagaz: "M1 14V2L9 14V2Z",
  othala: "M1 15L8 6L5 2L2 6L9 15",
};

/** Reconhece o nome digitado ("Ehwaz invertida"). Nome fora da lista: null, e a runa fica só com o nome. */
export function desenhoDaRuna(texto) {
  const palavras = String(texto ?? "").toLowerCase().split(/\s+/);
  const nome = palavras.find((p) => RUNAS[p]);
  if (!nome) return null;
  return { d: RUNAS[nome], invertida: palavras.some((p) => p.startsWith("invertid")) };
}
