import Link from "next/link";
import { exigirCampanha } from "@/lib/campanha";
import GavetaCampanha from "@/components/campanha/GavetaCampanha";
import MenuCampanha from "@/components/campanha/MenuCampanha";

export default async function CampanhaLayout({ children, params }) {
  const { id } = await params;
  const campanha = await exigirCampanha(id);

  const eMestre = campanha.papel === "MESTRE";
  const painel = `/campanhas/${id}/${eMestre ? "mestre" : "jogador"}`;

  const itens = [
    { rotulo: "Painel", href: painel },
    { rotulo: eMestre ? "Fichas" : "Minhas fichas", href: `/campanhas/${id}/fichas` },
    ...(eMestre ? [{ rotulo: "Jogadores" }] : []),
    { rotulo: "Anotações" },
    { rotulo: "Quadro" },
    { rotulo: "Sistema" },
    ...(eMestre ? [{ rotulo: "Configurações" }] : []),
  ];

  const contagem =
    typeof campanha.jogadores === "number"
      ? ` · ${campanha.jogadores}${campanha.maxJogadores ? `/${campanha.maxJogadores}` : ""} jogadores`
      : "";

  return (
    // `fundo-campanha`: nas abas de raça da ficha, o globals.css pinta este fundo com o tom da raça.
    <div className="fundo-campanha flex min-h-screen flex-1 flex-col bg-wi-ink font-wi-body text-wi-bone">
      <header className="sticky top-0 z-20 border-b border-wi-deep bg-wi-ink">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-1.5 md:gap-4 md:py-2.5">
          {/* Celular: ☰, campanha e papel numa linha só. O resto fica na gaveta. */}
          <GavetaCampanha itens={itens} titulo={campanha.titulo} detalhe={`${campanha.sistema}${contagem}`} />
          <span className="hidden whitespace-nowrap md:inline font-wi-display text-lg tracking-titulo">WAR IF</span>
          <div className="min-w-0 flex-1">
            <b className="block truncate font-wi-display text-lg font-normal leading-tight md:text-xl md:leading-none">
              {campanha.titulo}
            </b>
            <span className="mt-1 hidden truncate font-mono md:block text-xs uppercase leading-snug tracking-rotulo text-wi-ash">
              {campanha.sistema}
              {contagem}
            </span>
          </div>
          <span className="shrink-0 border border-wi-alert px-2 py-1 font-mono text-xs uppercase tracking-rotulo text-wi-alert">
            {eMestre ? "Mestre" : "Jogador"}
          </span>
          <Link
            href="/campanhas"
            className="whitespace-nowrap border border-wi-steel hidden md:inline-flex min-h-11 items-center px-3.5 font-mono text-xs uppercase tracking-rotulo transition-colors hover:bg-wi-bone hover:text-wi-ink"
          >
            ← Minhas campanhas
          </Link>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-5 md:grid-cols-[210px_minmax(0,1fr)] md:items-start md:gap-5">
        <MenuCampanha itens={itens} />
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}