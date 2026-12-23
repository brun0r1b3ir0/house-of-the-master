"use client";

import AvisoNeutro, { botaoNeutro } from "@/components/ui/AvisoNeutro";

export default function Erro({ reset }) {
  return (
    <AvisoNeutro
      titulo="Não foi possível carregar"
      texto="O servidor não respondeu. Tente de novo em alguns instantes."
      acao={
        <button type="button" onClick={reset} className={botaoNeutro}>
          Tentar de novo
        </button>
      }
    />
  );
}
