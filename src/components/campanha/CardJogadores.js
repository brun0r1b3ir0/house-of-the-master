import Card from "./Card";
import CopiarCodigo from "./CopiarCodigo";

export default function CardJogadores({ campanha, eMestre }) {
  const n = campanha.jogadores;
  const max = campanha.maxJogadores;

  return (
    <Card
      titulo="Jogadores"
      acao={
        typeof n === "number" ? (
          <span className="font-mono text-xs uppercase tracking-rotulo text-wi-graphite">
            {n}
            {max ? ` / ${max}` : ""}
          </span>
        ) : null
      }
    >
      {eMestre && campanha.codigoConvite && (
        <div className="mb-2.5 flex items-center justify-between gap-2 border border-dashed border-wi-ink px-3 py-2.5">
          <div>
            <span className="block font-mono text-xs uppercase tracking-rotulo text-wi-graphite">
              Código de convite
            </span>
            <b className="font-mono text-lg font-medium tracking-codigo">
              {campanha.codigoConvite}
            </b>
          </div>
          <CopiarCodigo codigo={campanha.codigoConvite} />
        </div>
      )}
      <p className="py-1 italic text-wi-graphite">
        A lista com os nomes chega junto com as fichas.
      </p>
      {!eMestre && (
        <p className="mt-2 font-mono text-xs uppercase tracking-rotulo text-wi-graphite">
          Você só vê as suas fichas. O Mestre vê todas.
        </p>
      )}
    </Card>
  );
}