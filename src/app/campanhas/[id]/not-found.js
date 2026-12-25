import Link from "next/link";
import AvisoCampanha, { botaoCampanha } from "@/components/campanha/AvisoCampanha";

export default function FichaNaoEncontrada() {
  return (
    <AvisoCampanha
      titulo="Ficha não encontrada"
      texto="Ela foi arquivada, ou você não tem acesso a ela."
      acao={
        <Link href="/campanhas" className={botaoCampanha}>
          Minhas campanhas
        </Link>
      }
    />
  );
}
