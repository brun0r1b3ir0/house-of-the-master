import Link from "next/link";
import Card from "./Card";
import FichaItem from "./FichaItem";
import BotaoNovoPJ from "./BotaoNovoPJ";

const botao =
  "inline-flex min-h-11 items-center border border-wi-blood bg-wi-blood px-3 md:min-h-9 font-mono text-xs uppercase tracking-rotulo text-wi-bone transition-opacity hover:opacity-85";

const LIMITE = 5;

export default function CardFichas({ campanhaId, eMestre, fichas = [], erro = false }) {
  const recentes = fichas.slice(0, LIMITE);
  const restantes = fichas.length - recentes.length;

  return (
    <Card
      titulo={eMestre ? "Fichas da campanha" : "Minhas fichas"}
      acao={
        // Mestre: formulário de NPC. Jogador: cria o PJ e abre o assistente (como na lista de fichas).
        eMestre ? (
          <Link href={`/campanhas/${campanhaId}/fichas/nova`} className={botao}>
            + Ficha de NPC
          </Link>
        ) : (
          <BotaoNovoPJ campanhaId={campanhaId} className={botao} />
        )
      }
    >
      {erro ? (
        <p className="py-2 italic text-wi-graphite">Não foi possível carregar as fichas agora.</p>
      ) : recentes.length === 0 ? (
        <p className="py-2 italic text-wi-graphite">
          {eMestre
            ? "Nenhuma ficha ainda. As fichas dos jogadores aparecem aqui, em leitura."
            : "Você ainda não tem fichas nesta campanha."}
        </p>
      ) : (
        <div className="grid gap-2">
          {recentes.map((ficha) => (
            <FichaItem key={ficha.id} campanhaId={campanhaId} ficha={ficha} mostrarDono={eMestre} />
          ))}
          {restantes > 0 && (
            <Link
              href={`/campanhas/${campanhaId}/fichas`}
              className="flex min-h-11 items-center font-mono text-xs uppercase tracking-rotulo text-wi-graphite underline-offset-4 hover:text-wi-ink hover:underline"
            >
              Ver todas ({fichas.length}) →
            </Link>
          )}
        </div>
      )}
    </Card>
  );
}