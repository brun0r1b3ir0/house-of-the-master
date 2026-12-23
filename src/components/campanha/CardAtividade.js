import Card from "./Card";

export default function CardAtividade() {
  return (
    <Card
      titulo="Atividade recente"
      acao={
        <span className="font-mono text-xs uppercase tracking-rotulo text-wi-graphite">
          log de fichas
        </span>
      }
    >
      <p className="py-1 italic text-wi-graphite">Nenhuma alteração registrada ainda.</p>
    </Card>
  );
}