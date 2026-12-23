import Link from "next/link";
import AvisoNeutro, { botaoNeutro } from "@/components/ui/AvisoNeutro";

export default function NaoEncontrada() {
  return (
    <AvisoNeutro
      titulo="Página não encontrada"
      texto="O endereço está errado, a página saiu do ar ou você não participa desta campanha."
      acao={
        <Link href="/campanhas" className={botaoNeutro}>
          Minhas campanhas
        </Link>
      }
    />
  );
}
