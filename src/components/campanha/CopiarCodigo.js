"use client";

import { useState } from "react";

export default function CopiarCodigo({ codigo }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="border border-wi-ink min-h-11 px-3 md:min-h-9 font-mono text-xs uppercase tracking-rotulo text-wi-ink transition-colors hover:bg-wi-ink hover:text-wi-bone"
    >
      {copiado ? "Copiado" : "Copiar"}
    </button>
  );
}