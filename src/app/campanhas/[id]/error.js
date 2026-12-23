"use client";

import AvisoCampanha, { botaoCampanha } from "@/components/campanha/AvisoCampanha";

export default function ErroNaCampanha({ reset }) {
  return (
    <AvisoCampanha
      titulo="Não foi possível carregar"
      texto="O servidor não respondeu. Nada do que já estava salvo foi perdido."
      acao={
        <button type="button" onClick={reset} className={botaoCampanha}>
          Tentar de novo
        </button>
      }
    />
  );
}
