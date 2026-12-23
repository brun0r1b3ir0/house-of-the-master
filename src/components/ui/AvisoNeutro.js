import Link from "next/link";
import Logo from "./Logo";

// Página de aviso fora da campanha (não encontrada, erro). `acao` é o botão principal.
export default function AvisoNeutro({ titulo, texto, acao }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 py-16">
      <Link href="/" className="mb-10 flex min-h-11 items-center gap-2.5 font-display text-sm font-semibold text-ink">
        <Logo />
        House of the Master
      </Link>
      <div className="w-full max-w-md border border-paper-line bg-sheet p-8 sm:p-10">
        <h1 className="font-display text-2xl font-semibold text-ink">{titulo}</h1>
        <p className="mt-3 font-body text-base text-ink-soft">{texto}</p>
        <div className="mt-8">{acao}</div>
      </div>
    </main>
  );
}

export const botaoNeutro =
  "inline-flex min-h-11 items-center bg-wax px-6 font-mono text-xs uppercase tracking-rotulo text-sheet transition-colors hover:bg-wax-deep";
