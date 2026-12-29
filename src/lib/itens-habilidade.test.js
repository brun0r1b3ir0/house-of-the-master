import { afterEach, describe, expect, it, vi } from "vitest";
import { montarFalha, montarHabilidade, novoId } from "./itens-habilidade";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("itens de Habilidade e Falha", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("id é um UUID minúsculo, também fora de https", () => {
    expect(novoId()).toMatch(UUID);
    const original = globalThis.crypto;
    vi.stubGlobal("crypto", { getRandomValues: (a) => original.getRandomValues(a) });
    expect(novoId()).toMatch(UUID);
  });

  it("Habilidade leva só os campos do contrato", () => {
    const h = montarHabilidade({
      id: "x", nome: "  Tiro Certeiro ", grau: "GRAU_2", base: { tipo: "PERICIA", nome: "Furtividade", valor: 60 }, eh: 4, custo: 6,
    });
    expect(h).toEqual({
      id: "x", nome: "Tiro Certeiro", grau: "GRAU_2", passiva: false, base: { tipo: "PERICIA", nome: "Furtividade" }, descricao: "", efeito: "",
    });
  });

  it("Falha não leva base nem passiva", () => {
    expect(montarFalha({ id: "y", nome: "Medo", grau: "GRAU_3", passiva: true, base: {} })).toEqual({
      id: "y", nome: "Medo", grau: "GRAU_3", descricao: "", efeito: "",
    });
  });

  // O PATCH troca o item inteiro: mandar sem um dos textos apagaria o que estava salvo.
  it("mudar só o grau mantém Descrição e Efeito, nas duas listas", () => {
    const textos = { descricao: "Anos de prática.\n\nE um mestre.", efeito: "+10% em Furtividade." };
    const h = montarHabilidade({ id: "x", nome: "Passo", grau: "GRAU_2", base: { tipo: "ATRIBUTO", nome: "DES" }, ...textos });
    expect(montarHabilidade({ ...h, grau: "GRAU_1" })).toEqual({ ...h, grau: "GRAU_1" });
    expect(montarFalha({ id: "y", nome: "Medo", grau: "GRAU_3", ...textos })).toMatchObject(textos);
  });

  it("item antigo, sem efeito, vira texto vazio", () => {
    expect(montarFalha({ id: "y", nome: "Medo", grau: "GRAU_3", descricao: null }).efeito).toBe("");
  });

  it("respeita os tetos de nome, descrição e efeito", () => {
    const f = montarFalha({ nome: "a".repeat(100), grau: "GRAU_3", descricao: "b".repeat(3000), efeito: "c".repeat(3000) });
    expect([f.nome.length, f.descricao.length, f.efeito.length]).toEqual([80, 2000, 2000]);
  });
});
