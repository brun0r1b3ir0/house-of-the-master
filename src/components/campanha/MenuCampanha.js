"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const base = "flex min-h-11 items-center border-l-2 px-3.5 font-mono text-xs uppercase tracking-rotulo whitespace-nowrap";

// Item ativo = a rota atual é a do item ou está dentro dela.
function estaAtivo(pathname, href) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Itens do menu da campanha. Usados no menu lateral (PC) e na gaveta (celular).
// `aoEscolher`: a gaveta fecha quando um link é tocado.
// `aba-raca:` (variante do globals.css) clareia o menu quando a aba da raça da ficha está
// aberta, porque o fundo tingido derruba o contraste do cinza normal.
export function ItensMenu({ itens, aoEscolher }) {
  const pathname = usePathname();

  return itens.map((item) => {
    if (!item.href) {
      return (
        <span key={item.rotulo} aria-disabled="true" className={`${base} justify-between gap-2 border-transparent text-wi-ash`}>
          {item.rotulo}
          <em className="border border-wi-steel/60 px-1.5 py-px text-xs not-italic">em breve</em>
        </span>
      );
    }

    const ativo = estaAtivo(pathname, item.href);
    return (
      <Link
        key={item.rotulo}
        href={item.href}
        onClick={aoEscolher}
        aria-current={ativo ? "page" : undefined}
        className={`${base} ${
          ativo
            ? "border-wi-accent text-wi-bone"
            : "border-transparent text-wi-ash hover:text-wi-bone aba-raca:text-wi-fog aba-raca:hover:text-wi-bone"
        }`}
      >
        {item.rotulo}
      </Link>
    );
  });
}

// Menu lateral fixo do PC. No celular ele não aparece: quem mostra os itens é a GavetaCampanha.
export default function MenuCampanha({ itens }) {
  return (
    <nav aria-label="Navegação da campanha" className="hidden border-l border-wi-deep md:sticky md:top-20 md:flex md:flex-col md:[&>*]:-ml-px">
      <ItensMenu itens={itens} />
    </nav>
  );
}
