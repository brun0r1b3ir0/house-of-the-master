// Itens de Habilidade e Falha no formato exato da API (MODELO-FICHA.md, seção 2.8).
// A API recusa campo a mais com 400: EH, custo e outros valores calculados nunca entram aqui.

export const MAXIMO_ITENS = 50;
export const MAXIMO_NOME = 80;
export const MAXIMO_TEXTO = 2000; // descrição e efeito

/** UUID minúsculo. `randomUUID` só existe em https e localhost; o resto usa getRandomValues. */
export function novoId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; // versão 4
  b[8] = (b[8] & 0x3f) | 0x80; // variante
  const h = Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const texto = (t) => String(t ?? "").trim().slice(0, MAXIMO_TEXTO);

const comum = ({ id, nome, grau, descricao, efeito }) => ({
  id: id ?? novoId(),
  nome: String(nome ?? "").trim().slice(0, MAXIMO_NOME).trim(),
  grau,
  descricao: texto(descricao),
  efeito: texto(efeito),
});

/** @param {{ id?: string, nome: string, grau: string, passiva?: boolean, base: { tipo: "PERICIA"|"ATRIBUTO", nome: string }, descricao?: string, efeito?: string }} h */
export const montarHabilidade = (h) => ({
  ...comum(h),
  passiva: !!h.passiva,
  base: { tipo: h.base.tipo, nome: h.base.nome },
});

/** @param {{ id?: string, nome: string, grau: string, descricao?: string, efeito?: string }} f */
export const montarFalha = (f) => comum(f);
