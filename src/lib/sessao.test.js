import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { encode } from "next-auth/jwt";
import { lerToken } from "./sessao";

const SEGREDO = "segredo-de-teste";

async function cabecalhos(nomeDoCookie) {
  const valor = await encode({ token: { accessToken: "jwt-do-spring" }, secret: SEGREDO, salt: nomeDoCookie });
  return new Headers({ cookie: `outro=1; ${nomeDoCookie}=${valor}` });
}

describe("lerToken", () => {
  beforeEach(() => vi.stubEnv("AUTH_SECRET", SEGREDO));
  afterEach(() => vi.unstubAllEnvs());

  it("lê a sessão em http (localhost)", async () => {
    const token = await lerToken(await cabecalhos("authjs.session-token"));
    expect(token.accessToken).toBe("jwt-do-spring");
  });

  it("lê a sessão em https (túnel, Vercel)", async () => {
    const token = await lerToken(await cabecalhos("__Secure-authjs.session-token"));
    expect(token.accessToken).toBe("jwt-do-spring");
  });

  it("sem cookie, não há sessão", async () => {
    expect(await lerToken(new Headers())).toBeNull();
  });
});
