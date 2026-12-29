import { describe, it, expect } from "vitest";
import {
  PRIMORDIOS_MAGICA,
  periciaEhMagica,
  ehDaPericia,
  calcularEH,
  ehMelhorDoMundo,
  CLASSES,
  HUMANO_COMUM,
  classeHumana,
  proximaClasse,
  calcularHabilidades,
  GRAUS,
  custoPE,
  aprimorar,
  degradar,
  exigenciaDa,
} from "./habilidades";

// Perícia já calculada, como sai do calcularFicha (valor = base).
const per = (nome, categoria, valor, raca = "HUMANO") => ({
  nome,
  categoria,
  valor,
  magica: periciaEhMagica(nome, categoria, raca),
});
const chave = (classe) => classe?.chave ?? null;

describe("perícia mágica (derivada dos bônus fixos da raça)", () => {
  it.each([
    ["VAMPIRO", ["FISICA", "COMBATE"]],
    ["LOBISOMEM", ["FISICA", "COMBATE"]],
    ["CACADOR", ["FISICA", "COMBATE", "MENTAL"]],
    ["HUMANO", []],
    ["BRUXO", []],
    ["VIAJANTE", []],
    [null, []],
  ])("%s: categorias mágicas %j", (raca, magicas) => {
    for (const cat of ["FISICA", "COMBATE", "MENTAL", "INTERPESSOAL"]) {
      expect(periciaEhMagica("Qualquer", cat, raca)).toBe(magicas.includes(cat));
    }
  });

  it("Lobisomem: Lidar com Animais (por nome) e Olfato (Física) são mágicas; Psicologia não", () => {
    expect(periciaEhMagica("Lidar com Animais", "MENTAL", "LOBISOMEM")).toBe(true);
    expect(periciaEhMagica("  lidar com animais ", "MENTAL", "LOBISOMEM")).toBe(true);
    expect(periciaEhMagica("Olfato", "FISICA", "LOBISOMEM")).toBe(true);
    expect(periciaEhMagica("Psicologia", "MENTAL", "LOBISOMEM")).toBe(false);
    expect(periciaEhMagica("Lidar com Animais", "MENTAL", "HUMANO")).toBe(false);
  });

  it.each(["HUMANO", "CACADOR", "BRUXO", "VAMPIRO", "LOBISOMEM", "VIAJANTE", null])(
    "Primórdios (sem categoria) é mágica para %s",
    (raca) => {
      expect(PRIMORDIOS_MAGICA).toBe(true);
      expect(periciaEhMagica("Primórdios", "DESCONHECIDA", raca)).toBe(true);
    },
  );
});

describe("EH por perícia", () => {
  it.each([
    [0, 0],
    [49, 0],
    [50, 1],
    [59, 1],
    [60, 2],
    [74, 2],
    [75, 3],
    [120, 3],
  ])("valor base %i → %i EH", (valor, eh) => {
    expect(ehDaPericia(valor)).toBe(eh);
  });

  it("soma só as não mágicas, cada uma pela maior faixa", () => {
    const eh = calcularEH([per("A", "MENTAL", 50), per("B", "MENTAL", 60), per("C", "MENTAL", 75), per("D", "MENTAL", 49)]);
    expect(eh).toEqual({ pericias: 6, falhas: 0, total: 6, ocupado: 0, livre: 6 });
  });

  it("vampiro: Briga base 95 não dá EH nem é Melhor do Mundo; Psicologia base 90 é", () => {
    const briga = per("Lutar (Briga)", "COMBATE", 95, "VAMPIRO");
    const psico = per("Psicologia", "MENTAL", 90, "VAMPIRO");
    expect(briga.magica).toBe(true);
    expect(calcularEH([briga]).pericias).toBe(0);
    expect(ehMelhorDoMundo(briga)).toBe(false);
    expect(ehMelhorDoMundo(psico)).toBe(true);
    expect(calcularEH([briga, psico]).pericias).toBe(3);
  });

  it("Caçador com tudo em 90: 0 EH de perícias; Melhor do Mundo só nas Interpessoais", () => {
    const lista = ["FISICA", "COMBATE", "MENTAL", "INTERPESSOAL"].map((cat) => per(cat, cat, 90, "CACADOR"));
    const r = calcularHabilidades(lista, "CACADOR");
    expect(r.eh.pericias).toBe(0);
    expect(r.melhoresDoMundo).toEqual(["INTERPESSOAL"]);
  });

  it("Caçador: o EH vem das caçadas", () => {
    const r = calcularHabilidades([], "CACADOR", { cacas: { vampiros: 1, bruxos: 2 } });
    expect(r.eh).toMatchObject({ pericias: 0, cacas: 13, total: 13, livre: 13 });
  });

  it("falhas dão EH e habilidades ocupam, por grau; livre = total − ocupado", () => {
    const pericias = [per("A", "MENTAL", 75)]; // 3
    const falhas = [{ grau: "GRAU_3" }, { grau: "GRAU_2" }, { grau: "GRAU_1" }, { grau: "ESPECIAL" }]; // 1+2+3+5
    const habilidades = [{ grau: "GRAU_3" }, { grau: "GRAU_2" }, { grau: "GRAU_1" }, { grau: "ESPECIAL" }]; // 3+4+5+7
    expect(calcularEH(pericias, falhas, habilidades)).toEqual({ pericias: 3, falhas: 11, total: 14, ocupado: 19, livre: -5 });
  });

  it("falhas e habilidades vazias por padrão", () => {
    expect(calcularEH([per("A", "MENTAL", 60)])).toEqual({ pericias: 2, falhas: 0, total: 2, ocupado: 0, livre: 2 });
  });
});

describe("Primórdios: nunca dá EH nem é Melhor do Mundo", () => {
  it.each(["HUMANO", "CACADOR"])("%s com Primórdios 90+", (raca) => {
    const primordios = per("Primórdios", "DESCONHECIDA", 95, raca);
    expect(primordios.magica).toBe(true);
    expect(ehMelhorDoMundo(primordios)).toBe(false);
    const r = calcularHabilidades([primordios], raca);
    expect(r.eh.pericias).toBe(0);
    expect(r.melhoresDoMundo).toEqual([]);
    // Para o Caçador, até as mágicas contam para o requisito de 50+ das Classes.
    expect(r.periciasAcima50).toBe(raca === "CACADOR" ? 1 : 0);
  });
});

describe("Melhor do Mundo", () => {
  it("não mágica com base 90+; 89 não é", () => {
    expect(ehMelhorDoMundo(per("A", "MENTAL", 90))).toBe(true);
    expect(ehMelhorDoMundo(per("A", "MENTAL", 89))).toBe(false);
  });
});

describe("classes humanas", () => {
  // contagem = { melhorDoMundo, periciasAcima50, eh (TOTAL) }
  const c = (melhorDoMundo, periciasAcima50, eh) => ({ melhorDoMundo, periciasAcima50, eh });

  it.each([
    ["HABILIDOSO", c(0, 10, 14), "HABILIDOSO"],
    ["HABILIDOSO − 1 perícia", c(0, 9, 14), "COMUM"],
    ["HABILIDOSO − 1 EH", c(0, 10, 13), "COMUM"],
    ["PROFISSIONAL", c(0, 12, 21), "PROFISSIONAL"],
    ["PROFISSIONAL − 1 perícia", c(0, 11, 21), "HABILIDOSO"],
    ["PROFISSIONAL − 1 EH", c(0, 12, 20), "HABILIDOSO"],
    ["PERITO", c(0, 14, 28), "PERITO"],
    ["PERITO − 1 perícia", c(0, 13, 28), "PROFISSIONAL"],
    ["PERITO − 1 EH", c(0, 14, 27), "PROFISSIONAL"],
    ["ESPECIALISTA", c(1, 14, 28), "ESPECIALISTA"],
    ["ESPECIALISTA − 1 Melhor do Mundo", c(0, 14, 28), "PERITO"],
    ["ESPECIALISTA − 1 perícia", c(1, 13, 28), "PROFISSIONAL"],
    ["ESPECIALISTA − 1 EH", c(1, 14, 27), "PROFISSIONAL"],
    ["EXTRAORDINÁRIO", c(2, 17, 35), "EXTRAORDINARIO"],
    ["EXTRAORDINÁRIO − 1 Melhor do Mundo", c(1, 17, 35), "ESPECIALISTA"],
    ["EXTRAORDINÁRIO − 1 perícia", c(2, 16, 35), "ESPECIALISTA"],
    ["EXTRAORDINÁRIO − 1 EH", c(2, 17, 34), "ESPECIALISTA"],
    ["nada", c(0, 0, 0), "COMUM"],
  ])("%s → %s", (_, contagem, esperada) => {
    expect(chave(classeHumana("HUMANO", contagem))).toBe(esperada);
  });

  it("raça nula vale como Humano", () => {
    expect(chave(classeHumana(null, c(0, 10, 14)))).toBe("HABILIDOSO");
  });

  it.each(["VAMPIRO", "LOBISOMEM", "BRUXO", "VIAJANTE"])("%s: classe null", (raca) => {
    expect(classeHumana(raca, c(2, 17, 35))).toBeNull();
    expect(proximaClasse(raca, c(0, 0, 0))).toBeNull();
    const r = calcularHabilidades([per("A", "MENTAL", 90, raca)], raca);
    expect(r.classe).toBeNull();
    expect(r.beneficios).toBeNull();
    expect(r.proxima).toBeNull();
  });

  it("PE máximo acumula por classe; recuperação substitui", () => {
    expect(HUMANO_COMUM).toMatchObject({ bonusPE: 0, recuperacaoPE: "2 PE por hora" });
    expect(CLASSES.map((x) => [x.chave, x.bonusPE, x.recuperacaoPE])).toEqual([
      ["HABILIDOSO", 0, "1 PE a cada 30 minutos"],
      ["PROFISSIONAL", 1, "3 PE por hora"],
      ["PERITO", 2, "4 PE por hora"],
      ["ESPECIALISTA", 3, "6 PE por hora"],
      ["EXTRAORDINARIO", 5, "1 PE por turno"],
    ]);
    // o que cada classe acrescenta sobre a anterior
    expect(CLASSES.map((x) => x.incrementoPE)).toEqual([0, 1, 1, 1, 2]);
  });

  it("Grau Único e ação bônus (só informação)", () => {
    const por = Object.fromEntries(CLASSES.map((x) => [x.chave, x]));
    expect(por.PERITO).toMatchObject({ grauUnico: false, acoesBonus: 0 });
    expect(por.ESPECIALISTA).toMatchObject({ grauUnico: true, acoesBonus: 0 });
    expect(por.EXTRAORDINARIO).toMatchObject({ grauUnico: true, acoesBonus: 1 });
  });

  it("próxima classe mostra atual / necessário de cada requisito", () => {
    const p = proximaClasse("HUMANO", c(0, 14, 28)); // Perito → Especialista
    expect(p.classe.chave).toBe("ESPECIALISTA");
    expect(p.requisitos).toEqual([
      { chave: "melhorDoMundo", nome: "Melhor do Mundo", atual: 0, necessario: 1, falta: 1, ok: false },
      { chave: "periciasAcima50", nome: "Perícias 50+", atual: 14, necessario: 14, falta: 0, ok: true },
      { chave: "eh", nome: "EH total", atual: 28, necessario: 28, falta: 0, ok: true },
    ]);
  });

  it("humano comum: próxima é Habilidoso; Extraordinário não tem próxima", () => {
    expect(proximaClasse("HUMANO", c(0, 3, 5)).classe.chave).toBe("HABILIDOSO");
    expect(proximaClasse("HUMANO", c(0, 3, 5)).requisitos.map((r) => r.chave)).toEqual(["periciasAcima50", "eh"]);
    expect(proximaClasse("HUMANO", c(2, 17, 35))).toBeNull();
  });
});

describe("calcularHabilidades (saída para a aba)", () => {
  it("humano Habilidoso: 10 perícias em 50 + falhas para chegar a 14 EH", () => {
    const pericias = Array.from({ length: 10 }, (_, i) => per(`P${i}`, "MENTAL", 50));
    const r = calcularHabilidades(pericias, "HUMANO", { falhas: [{ grau: "GRAU_1" }, { grau: "GRAU_3" }] });
    expect(r.eh).toEqual({ pericias: 10, falhas: 4, total: 14, ocupado: 0, livre: 14 });
    expect(r.periciasAcima50).toBe(10);
    expect(r.classe.chave).toBe("HABILIDOSO");
    expect(r.beneficios).toEqual({ recuperacaoPE: "1 PE a cada 30 minutos", bonusPE: 0, grauUnico: false, acoesBonus: 0 });
    expect(r.proxima.classe.chave).toBe("PROFISSIONAL");
  });

  it("EH ocupado não tira a classe (a classe usa o EH TOTAL)", () => {
    const pericias = Array.from({ length: 10 }, (_, i) => per(`P${i}`, "MENTAL", 50));
    const r = calcularHabilidades(pericias, "HUMANO", {
      falhas: [{ grau: "GRAU_1" }, { grau: "GRAU_3" }],
      habilidades: [{ grau: "ESPECIAL" }, { grau: "ESPECIAL" }],
    });
    expect(r.eh.livre).toBe(0);
    expect(r.classe.chave).toBe("HABILIDOSO");
  });

  it("lista os nomes das perícias Melhor do Mundo", () => {
    const r = calcularHabilidades([per("Ciência", "MENTAL", 92), per("Charme", "INTERPESSOAL", 89)], "HUMANO");
    expect(r.melhoresDoMundo).toEqual(["Ciência"]);
  });
});

describe("Classes do Caçador", () => {
  const fisicas = (n, valor) => Array.from({ length: n }, (_, i) => per(`F${i}`, "FISICA", valor, "CACADOR"));

  it("perícia mágica conta, já com o bônus da Marca: 46 vale 51 e 44 fica fora", () => {
    expect(calcularHabilidades(fisicas(1, 46), "CACADOR").periciasAcima50).toBe(1);
    expect(calcularHabilidades(fisicas(1, 45), "CACADOR").periciasAcima50).toBe(1);
    expect(calcularHabilidades(fisicas(1, 44), "CACADOR").periciasAcima50).toBe(0);
  });

  it("no nível 1 da Marca (+15), 36 vale 51", () => {
    expect(calcularHabilidades(fisicas(1, 36), "CACADOR", { nivelMarca: 1 }).periciasAcima50).toBe(1);
    expect(calcularHabilidades(fisicas(1, 36), "CACADOR", { nivelMarca: 0 }).periciasAcima50).toBe(0);
  });

  it("Interpessoal não recebe o bônus: precisa de 50 de verdade", () => {
    const charme = (v) => [per("Charme", "INTERPESSOAL", v, "CACADOR")];
    expect(calcularHabilidades(charme(46), "CACADOR").periciasAcima50).toBe(0);
    expect(calcularHabilidades(charme(50), "CACADOR").periciasAcima50).toBe(1);
  });

  it("Humano não ganha esse bônus: 46 continua fora", () => {
    expect(calcularHabilidades([per("Escalar", "FISICA", 46)], "HUMANO").periciasAcima50).toBe(0);
  });

  it("EH dos requisitos vem das caçadas e das Falhas", () => {
    const r = calcularHabilidades(fisicas(10, 46), "CACADOR", { cacas: { vampiros: 1, bruxos: 2 }, falhas: [{ grau: "GRAU_3" }] });
    expect(r.eh.total).toBe(14); // 7 + 6 + 1
    expect(r.classe.chave).toBe("HABILIDOSO");
    expect(r.proxima.classe.chave).toBe("PROFISSIONAL");
  });

  it("sem classe: recupera 2 PE por hora e a próxima é Habilidoso", () => {
    const r = calcularHabilidades([], "CACADOR");
    expect(r.classe).toMatchObject({ chave: "COMUM", nome: "Sem Classe" });
    expect(r.beneficios).toMatchObject({ recuperacaoPE: "2 PE por hora", bonusPE: 0 });
    expect(r.proxima.classe.chave).toBe("HABILIDOSO");
  });

  it("Melhor do Mundo continua fora do alcance nas mágicas", () => {
    const r = calcularHabilidades([...fisicas(14, 95), per("Charme", "INTERPESSOAL", 90, "CACADOR")], "CACADOR", { cacas: { vampiros: 4 } });
    expect(r.melhoresDoMundo).toEqual(["Charme"]);
    expect(r.classe.chave).toBe("ESPECIALISTA");
  });
});

describe("graus de Habilidade", () => {
  it("tabela do Sistemático", () => {
    expect(GRAUS.map((g) => [g.chave, g.eh, g.pe, g.horas, g.exige])).toEqual([
      ["GRAU_3", 3, 4, 18, 30],
      ["GRAU_2", 4, 6, 24, 40],
      ["GRAU_1", 5, 8, 32, 50],
      ["ESPECIAL", 7, 12, 48, 60],
      ["UNICO", 10, 16, 72, 70],
    ]);
  });

  it("Ativa gasta PE; Passiva não", () => {
    expect(custoPE("ESPECIAL")).toBe(12);
    expect(custoPE("ESPECIAL", true)).toBe(0);
  });

  it("Único ocupa 10 EH", () => {
    expect(calcularEH([], [], [{ grau: "UNICO" }]).ocupado).toBe(10);
  });
});

describe("aprimorar", () => {
  const humano = { raca: "HUMANO", ehLivre: 20 };

  it("1 → Especial: 3 EH livres e 24 h; passa a ocupar 7", () => {
    expect(aprimorar("GRAU_1", "ESPECIAL", humano)).toEqual({ pode: true, motivo: null, ehNecessario: 3, horas: 24, ehOcupado: 7 });
  });

  it("Especial → Único: 5 EH livres e 36 h, só com a Classe certa", () => {
    expect(aprimorar("ESPECIAL", "UNICO", { ...humano, grauUnico: true })).toMatchObject({ pode: true, ehNecessario: 5, horas: 36, ehOcupado: 10 });
    expect(aprimorar("ESPECIAL", "UNICO", humano)).toMatchObject({ pode: false, motivo: expect.stringContaining("Especialista") });
  });

  it("Caçador: instantâneo, mas exige os EH livres", () => {
    expect(aprimorar("GRAU_1", "ESPECIAL", { raca: "CACADOR", ehLivre: 3 })).toMatchObject({ pode: true, horas: 0 });
    expect(aprimorar("GRAU_1", "ESPECIAL", { raca: "CACADOR", ehLivre: 2 })).toMatchObject({ pode: false, motivo: "Precisa de 3 EH livres." });
  });

  it("no máximo 2 graus de uma vez", () => {
    expect(aprimorar("GRAU_3", "GRAU_1", humano).pode).toBe(true);
    expect(aprimorar("GRAU_3", "ESPECIAL", humano)).toMatchObject({ pode: false, motivo: "No máximo 2 graus de uma vez." });
  });

  it("Único só a partir de Especial", () => {
    expect(aprimorar("GRAU_1", "UNICO", { ...humano, grauUnico: true }).pode).toBe(false);
  });

  it("não aprimora para o mesmo grau, para baixo ou para grau desconhecido", () => {
    for (const para of ["GRAU_1", "GRAU_2", "OUTRO"]) expect(aprimorar("GRAU_1", para, humano).pode).toBe(false);
  });

  it("outras raças não aprimoram", () => {
    expect(aprimorar("GRAU_3", "GRAU_2", { raca: "VAMPIRO", ehLivre: 20 }).pode).toBe(false);
  });
});

describe("degradar", () => {
  it("Especial → 1 devolve 2 EH; Único → Especial devolve 3", () => {
    expect(degradar("ESPECIAL", "GRAU_1", { raca: "HUMANO" })).toEqual({ pode: true, motivo: null, ehDevolvido: 2 });
    expect(degradar("UNICO", "ESPECIAL", { raca: "CACADOR" })).toMatchObject({ pode: true, ehDevolvido: 3 });
  });

  it("não degrada para cima nem em outras raças", () => {
    expect(degradar("GRAU_2", "GRAU_1", { raca: "HUMANO" })).toMatchObject({ pode: false, ehDevolvido: 0 });
    expect(degradar("ESPECIAL", "GRAU_1", { raca: "LOBISOMEM" }).pode).toBe(false);
  });
});

describe("valor mínimo exigido", () => {
  const hab = (grau, tipo, nome) => ({ grau, base: { tipo, nome } });
  const f = (raca, estado = {}, pericias = []) => ({ raca, estado: { atributos: { FOR: 50, INT: 50 }, ...estado }, pericias });
  const p = (nome, categoria, valor) => [{ nome, categoria, valor }];

  it("Humano usa o valor da ficha", () => {
    expect(exigenciaDa(hab("GRAU_1", "PERICIA", "Escalar"), f("HUMANO", {}, p("Escalar", "FISICA", 49)))).toEqual({ valor: 49, exige: 50, alcanca: false });
    expect(exigenciaDa(hab("GRAU_1", "ATRIBUTO", "INT"), f("HUMANO")).alcanca).toBe(true);
  });

  it("bônus de raça conta: Vampiro com Escalar 40 alcança Especial", () => {
    expect(exigenciaDa(hab("ESPECIAL", "PERICIA", "Escalar"), f("VAMPIRO", {}, p("Escalar", "FISICA", 40)))).toEqual({ valor: 60, exige: 60, alcanca: true });
    expect(exigenciaDa(hab("UNICO", "ATRIBUTO", "FOR"), f("VAMPIRO")).valor).toBe(120);
  });

  it("Lobisomem: bônus por nome entra", () => {
    expect(exigenciaDa(hab("GRAU_2", "PERICIA", "Lidar com Animais"), f("LOBISOMEM", {}, p("Lidar com Animais", "MENTAL", 25))).valor).toBe(45);
  });

  it("Caçador usa o nível da Marca", () => {
    const rastrear = p("Rastrear", "MENTAL", 40);
    expect(exigenciaDa(hab("GRAU_1", "PERICIA", "Rastrear"), f("CACADOR", { marca: { nivel: 0 } }, rastrear)).valor).toBe(45);
    expect(exigenciaDa(hab("GRAU_1", "PERICIA", "Rastrear"), f("CACADOR", { marca: { nivel: 1 } }, rastrear)).valor).toBe(55);
  });

  it("perícia que não existe na ficha não alcança", () => {
    expect(exigenciaDa(hab("GRAU_3", "PERICIA", "Olfato"), f("HUMANO"))).toMatchObject({ valor: null, alcanca: false });
  });
});
