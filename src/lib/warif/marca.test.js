import { describe, it, expect } from "vitest";
import { bonusDaMarca, ehDasCacas, nivelDaMarca } from "./marca";

describe("Marca do Caçador", () => {
  it("nível 0: +5 em FOR, DES e POD e +5 nas perícias", () => {
    expect(bonusDaMarca(0)).toEqual({ atributos: { FOR: 5, DES: 5, POD: 5 }, pericias: 5 });
  });
  it("nível 1 soma com o nível 0", () => {
    expect(bonusDaMarca(1)).toEqual({ atributos: { FOR: 15, DES: 15, POD: 15, INT: 10, CON: 5 }, pericias: 15 });
  });
  it("nível ausente vale 0 e não passa do último definido", () => {
    expect(nivelDaMarca({})).toBe(0);
    expect(nivelDaMarca({ marca: { nivel: 9 } })).toBe(1);
  });
  it("vampiro dá 7 EH; as outras presas, 3", () => {
    expect(ehDasCacas({ vampiros: 2, bruxos: 1, lobisomens: 1, outros: 1 })).toBe(23);
    expect(ehDasCacas(undefined)).toBe(0);
  });
});
