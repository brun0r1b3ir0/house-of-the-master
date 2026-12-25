// Marca do Caçador: níveis, bônus somados, caçadas (EH) e Regeneração.
// Fonte: Sistematico War If - Caçadores.md. Só os níveis 0 e 1 têm regra definida.
//
// Na ficha: estado.papelCacador, estado.abates { vampiros, bruxos, lobisomens, outros } e estado.marca { nivel, runas: [], regeneracao }
// Só o nível é guardado; os bônus são sempre calculados daqui.

/** Ganho de CADA nível. O total do Caçador é a soma até o nível atual. */
export const NIVEIS_MARCA = [
  { nivel: 0, nome: "O Despertar", atributos: { FOR: 5, DES: 5, POD: 5 }, pericias: 5 },
  { nivel: 1, nome: null, atributos: { FOR: 10, DES: 10, POD: 10, INT: 10, CON: 5 }, pericias: 10 },
];

export const NIVEL_MAXIMO = NIVEIS_MARCA.length - 1;

export function nivelDaMarca(estado) {
  return Math.min(NIVEL_MAXIMO, Math.max(0, Math.floor(estado?.marca?.nivel || 0)));
}

/** Bônus somados até o nível: { atributos: { FOR, ... }, pericias }. */
export function bonusDaMarca(nivel) {
  const atributos = {};
  let pericias = 0;
  for (const n of NIVEIS_MARCA.slice(0, nivel + 1)) {
    pericias += n.pericias;
    for (const [k, v] of Object.entries(n.atributos)) atributos[k] = (atributos[k] ?? 0) + v;
  }
  return { atributos, pericias };
}

export const PRESAS = [
  { chave: "vampiros", nome: "Vampiros", eh: 7 },
  { chave: "bruxos", nome: "Bruxos", eh: 3 },
  { chave: "lobisomens", nome: "Lobisomens", eh: 3 },
  { chave: "outros", nome: "Outras criaturas", eh: 3 },
];

/** EH que as caçadas dão. */
export const ehDasCacas = (cacas) => PRESAS.reduce((s, p) => s + (cacas?.[p.chave] ?? 0) * p.eh, 0);

export const REGENERACAO = { custoPE: 7, turnos: 10, curaPorTurno: 1 };

export const PAPEIS = [
  { valor: "MESTRE", rotulo: "Mestre" },
  { valor: "RASTREADOR", rotulo: "Rastreador" },
  { valor: "COMBATENTE", rotulo: "Combatente" },
];
export const nomePapel = (papel) => PAPEIS.find((p) => p.valor === papel)?.rotulo ?? null;
