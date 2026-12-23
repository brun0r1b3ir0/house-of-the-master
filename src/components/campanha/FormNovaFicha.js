"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Seletor from "@/components/ui/Seletor";
import { RACAS_COM_COR } from "@/lib/ficha-visual";
import { campo, campoNome, rotulo } from "@/components/criacao/estilos";

export default function FormNovaFicha({ campanhaId, tipo }) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [ocupacao, setOcupacao] = useState("");
  const [raca, setRaca] = useState("HUMANO");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) {
      setErro("Dê um nome ao personagem.");
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch(`/api/campanhas/${encodeURIComponent(campanhaId)}/fichas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo,
          nome: nome.trim(),
          ocupacao: ocupacao.trim() || undefined,
          raca,
        }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        const dados = await res.json().catch(() => null);
        setErro(dados?.mensagem || "Não foi possível criar a ficha.");
        setEnviando(false);
        return;
      }

      const criada = await res.json();
      // PJ passa pelo assistente de criação (atributos, profissão...); NPC vai direto para a ficha.
      const destino = `/campanhas/${encodeURIComponent(campanhaId)}/fichas/${criada.id}`;
      router.push(tipo === "PJ" ? `${destino}/criar` : destino);
      router.refresh();
    } catch {
      setErro("Não foi possível falar com o servidor. Tente de novo.");
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="grid max-w-xl gap-5" noValidate>
      <p className="text-sm text-wi-graphite">
        Você está criando um <b className="text-wi-ink">{tipo}</b>
        {tipo === "NPC" ? " (personagem do Mestre)." : " (seu personagem)."}
      </p>

      <label className="block">
        <span className={rotulo}>Nome</span>
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          maxLength={120}
          autoFocus
          className={campoNome}
          placeholder="Como o personagem se chama"
        />
      </label>

      <label className="block">
        <span className={rotulo}>Ocupação (opcional)</span>
        <input
          value={ocupacao}
          onChange={(e) => setOcupacao(e.target.value)}
          maxLength={120}
          className={campo}
          placeholder="Detetive, médico, caçador de recompensas..."
        />
      </label>

      <div>
          <Seletor rotulo="Raça" valor={raca} opcoes={RACAS_COM_COR} onEscolher={setRaca} />
      </div>

      {erro && (
        <p role="alert" className="border border-wi-accent px-3 py-2 text-sm text-wi-accent">
          {erro}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href={`/campanhas/${campanhaId}/fichas`}
          className="border border-wi-ink inline-flex min-h-11 items-center justify-center px-3.5 font-mono text-xs uppercase tracking-rotulo text-wi-ink transition-colors hover:bg-wi-ink hover:text-wi-bone"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={enviando}
          className="border border-wi-blood bg-wi-blood min-h-11 px-3.5 font-mono text-xs uppercase tracking-rotulo text-wi-bone transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-55"
        >
          {enviando ? "Criando..." : "Criar ficha"}
        </button>
      </div>
    </form>
  );
}