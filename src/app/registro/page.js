// src/app/registro/page.js
"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function RegistroPage() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");

    if (!nome || !email || !senha || !confirmarSenha) {
      setErro("Preencha todos os campos para continuar.");
      return;
    }

    if (senha.length < 8) {
      setErro("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setCarregando(true);

    try {
      const res = await fetch("/api/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });

      const dados = await res.json();

      if (!res.ok) {
        setErro(dados.mensagem || "Não foi possível criar a conta.");
        return;
      }

      // Conta criada: já entra direto, sem pedir login de novo
      const login = await signIn("credentials", {
        email,
        senha,
        redirect: false,
      });

      if (login?.error) {
        router.push("/login");
        return;
      }

      router.push("/campanhas");
      router.refresh();
    } catch {
      setErro("Não foi possível criar a conta agora. Tente novamente.");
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

        <div className="bg-sheet border border-paper-line p-8 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-rotulo text-wax mb-3">
            Nova conta
          </p>
          <h1 className="font-display text-2xl font-semibold text-ink mb-2">
            Criar conta
          </h1>
          <p className="font-body text-sm text-ink-soft mb-8">
            Sua conta é única — o papel de Mestre ou Jogador é definido depois, dentro de cada campanha.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">

            <div className="flex flex-col gap-2">
              <label
                htmlFor="nome"
                className="font-mono text-xs uppercase tracking-rotulo text-ink-faint"
              >
                Nome
              </label>
              <input
                id="nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome"
                className="bg-transparent border-b border-paper-line min-h-11 py-2 font-body text-base text-ink placeholder:text-ink-faint outline-none focus:border-wax transition-colors"
              />
            </div>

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
                placeholder="mínimo 8 caracteres"
                className="bg-transparent border-b border-paper-line min-h-11 py-2 font-body text-base text-ink placeholder:text-ink-faint outline-none focus:border-wax transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="confirmarSenha"
                className="font-mono text-xs uppercase tracking-rotulo text-ink-faint"
              >
                Confirmar senha
              </label>
              <input
                id="confirmarSenha"
                type="password"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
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
              {carregando ? "Criando conta..." : "Criar conta"}
            </button>
          </form>
        </div>

        <p className="font-body text-sm text-ink-soft text-center mt-6">
          Já tem conta?{" "}
          <Link href="/login" className="text-wax hover:underline">
            Entrar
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