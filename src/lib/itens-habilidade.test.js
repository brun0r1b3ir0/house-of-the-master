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
      id: "x", nome: "Tiro Certeiro", grau: "GRAU_2", passiva: false, base: { tipo: "PERICIA", nome: "Furtividade" }, descricao: "",
    });
  });

  it("Falha não leva base nem passiva", () => {
    expect(montarFalha({ id: "y", nome: "Medo", grau: "GRAU_3", passiva: true, base: {} })).toEqual({
      id: "y", nome: "Medo", grau: "GRAU_3", descricao: "",
    });
  });

  it("respeita os tetos de nome e descrição", () => {
    const f = montarFalha({ nome: "a".repeat(100), grau: "GRAU_3", descricao: "b".repeat(3000) });
    expect([f.nome.length, f.descricao.length]).toEqual([80, 2000]);
  });
});
