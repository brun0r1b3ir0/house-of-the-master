import { getToken } from "next-auth/jwt";

// O Auth.js troca o nome do cookie de sessão conforme o endereço: em http (localhost) é
// "authjs.session-token"; em https (túnel, Vercel) ganha o prefixo "__Secure-".
// O getToken não descobre isso sozinho: sem `secureCookie`, só procura o nome do http.
const COOKIE_SEGURO = "__Secure-authjs.session-token";

/** Token da sessão (com o accessToken do Spring), em http ou https. null se não houver sessão. */
export function lerToken(headers) {
  return getToken({
    req: { headers },
    secret: process.env.AUTH_SECRET,
    secureCookie: (headers.get("cookie") ?? "").includes(COOKIE_SEGURO),
  });
}
