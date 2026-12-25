
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Seletor from "@/components/ui/Seletor";
import Logo from "@/components/ui/Logo";

const sistemasDisponiveis = [
  "Call of Cthulhu (padrão)",
  "Call of Cthulhu (War If — homebrew)",
  "Outro / homebrew personalizado",
];

export default function NovaCampanhaPage() {
  const [nome, setNome] = useState("");
  const [sistema, setSistema] = useState(sistemasDisponiveis[0]);
  const [descricao, setDescricao] = useState("");
  const [maxJogadores, setMaxJogadores] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) {
      setErro("Dê um nome para a campanha antes de continuar.");
      return;
    }

    setCarregando(true);

    try {
      const res = await fetch("/api/campanhas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim(),
          sistema,
          descricao: descricao.trim() || null,
          maxJogadores: maxJogadores ? Number(maxJogadores) : null,
        }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (!res.ok) {
        const dados = await res.json().catch(() => ({}));
        setErro(dados.mensagem || "Não foi possível criar a campanha.");
        return;
      }

      router.push("/campanhas");
      router.refresh();
    } catch {
      setErro("Não foi possível criar a campanha agora. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper px-4 sm:px-6 py-10">
      <div className="max-w-xl mx-auto">

        {/* Marca */}
        <div className="flex items-center gap-2.5 mb-10">
          <Logo />
          <span className="font-display font-semibold text-sm tracking-titulo text-ink">
            House of the Master
          </span>
        </div>

        <div className="bg-sheet border border-paper-line p-6 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-rotulo text-wax mb-3">
            Nova campanha
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink mb-2">
            Criar campanha
          </h1>
          <p className="font-body text-sm text-ink-soft mb-8">
            Ao criar, você se torna automaticamente o Mestre desta campanha.
            Um código de convite é gerado para você passar aos jogadores.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">

            {/* Nome */}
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
                placeholder="Ex: A Sombra Sobre Innsmouth"
                className="bg-transparent border-b border-paper-line min-h-11 py-2 font-body text-base text-ink placeholder:text-ink-faint outline-none focus:border-wax transition-colors"
              />
            </div>

            <Seletor
              tema="neutro"
              rotulo="Sistema"
              valor={sistema}
              opcoes={sistemasDisponiveis.map((nome) => ({ valor: nome, rotulo: nome }))}
              onEscolher={setSistema}
            />

            {/* Descrição — opcional, campo maior */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="descricao"
                className="font-mono text-xs uppercase tracking-rotulo text-ink-faint"
              >
                Descrição <span className="normal-case text-ink-faint">(opcional)</span>
              </label>
              <textarea
                id="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Do que se trata essa campanha? O que os jogadores devem esperar?"
                rows={3}
                className="bg-transparent border-b border-paper-line min-h-11 py-2 font-body text-base text-ink placeholder:text-ink-faint outline-none focus:border-wax transition-colors resize-none"
              />
            </div>

            {/* Máx. de jogadores */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="maxJogadores"
                className="font-mono text-xs uppercase tracking-rotulo text-ink-faint"
              >
                Máx. de jogadores <span className="normal-case text-ink-faint">(opcional)</span>
              </label>
              <input
                id="maxJogadores"
                type="number"
                min="1"
                value={maxJogadores}
                onChange={(e) => setMaxJogadores(e.target.value)}
                placeholder="Ex: 6"
                className="bg-transparent border-b border-paper-line min-h-11 py-2 font-body text-base text-ink placeholder:text-ink-faint outline-none focus:border-wax transition-colors"
              />
            </div>

            {erro && (
              <p role="alert" className="font-body text-sm text-wax">
                {erro}
              </p>
            )}

            {/* Ações — empilham no mobile, lado a lado no desktop */}
            <div className="flex flex-col-reverse sm:flex-row gap-3 mt-2">
              <Link
                href="/campanhas"
                className="font-mono text-xs uppercase tracking-titulo border border-paper-line text-ink-soft px-6 py-3.5 text-center hover:border-ink hover:text-ink transition-colors"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={carregando}
                className="font-mono text-xs uppercase tracking-titulo bg-wax text-sheet px-6 py-3.5 flex-1 hover:bg-wax-deep transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {carregando ? "Criando..." : "Criar campanha"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}