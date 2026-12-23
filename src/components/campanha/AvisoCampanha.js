// Aviso dentro da campanha (não encontrada, erro). O menu e o cabeçalho continuam na tela.
export default function AvisoCampanha({ titulo, texto, acao }) {
  return (
    <section className="border border-black bg-wi-paper p-6 text-wi-ink sm:p-8">
      <h1 className="font-wi-display text-2xl font-normal tracking-titulo">{titulo}</h1>
      <p className="mt-2 max-w-prose text-base text-wi-graphite">{texto}</p>
      <div className="mt-6">{acao}</div>
    </section>
  );
}

export const botaoCampanha =
  "inline-flex min-h-11 items-center border border-wi-blood bg-wi-blood px-4 font-mono text-xs uppercase tracking-rotulo text-wi-bone transition-opacity hover:opacity-85";
