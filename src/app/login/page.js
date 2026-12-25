// src/app/login/page.js
"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");

    if (!email || !senha) {
      setErro("Preencha email e senha para continuar.");
      return;
    }

    setCarregando(true);

    try {
      const resultado = await signIn("credentials", {
        email,
        senha,
        redirect: false,
      });

      if (resultado?.error) {
        setErro("Email ou senha inválidos.");
        return;
      }

      router.push("/campanhas");
      router.refresh();
    } catch {
      setErro("Não foi possível entrar agora. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">

        {/* Marca — agora é link para a landing */}
        <Link
          href="/"
          aria-label="Voltar à página inicial"
          className="flex min-h-11 items-center gap-2.5 justify-center mb-8 w-fit mx-auto"
        >
          <Logo />
          <span className="font-display font-semibold text-sm tracking-titulo text-ink">
            House of the Master
          </span>
        </Link>

        {/* O card em si é a "ficha" — mesmo padrão dos sheet-card do guia visual */}
        <div className="bg-sheet border border-paper-line p-8 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-rotulo text-wax mb-3">
            Acesso ao sistema
          </p>
          <h1 className="font-display text-2xl font-semibold text-ink mb-8">
            Entrar
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">

            <div className="flex flex-col gap-2">
              <label
                htmlFor="email"
                className="font-mono text-xs uppercase tracking-rotulo text-ink-faint"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="bg-transparent border-b border-paper-line min-h-11 py-2 font-body text-base text-ink placeholder:text-ink-faint outline-none focus:border-wax transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="senha"
                className="font-mono text-xs uppercase tracking-rotulo text-ink-faint"
              >
                Senha
              </label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent border-b border-paper-line min-h-11 py-2 font-body text-base text-ink placeholder:text-ink-faint outline-none focus:border-wax transition-colors"
              />
            </div>

            {erro && (
              <p role="alert" className="font-body text-sm text-wax">
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={carregando}
              className="font-mono text-xs uppercase tracking-titulo bg-wax text-sheet px-6 py-3.5 mt-2 hover:bg-wax-deep transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {carregando ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </div>

        <p className="font-body text-sm text-ink-soft text-center mt-6">
          Ainda não tem conta?{" "}
          <Link href="/registro" className="text-wax hover:underline">
            Criar conta
          </Link>
        </p>

        <Link
          href="/"
          className="flex w-fit mx-auto font-mono text-xs uppercase tracking-rotulo text-ink-faint hover:text-ink transition-colors mt-5 min-h-11 items-center"
        >
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}