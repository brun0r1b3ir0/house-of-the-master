import Card from "@/components/campanha/Card";
import { metade, quinto } from "@/lib/warif";
import { NOMES_ATRIBUTOS } from "@/lib/ficha-visual";
import { regrasAtributos } from "@/lib/warif/criacao";
import { CampoNumero } from "./controles";

const ORDEM = ["FOR", "CON", "TAM", "DES", "APA", "INT", "POD", "EDU"];
const GRADE = "grid grid-cols-[minmax(0,1fr)_104px_32px_32px] sm:grid-cols-[minmax(0,1fr)_112px_36px_36px] items-center";

export default function CardAtributos({ base = {}, efetivos = {}, raca, editavel, alterar }) {
  // FOR/DES do vampiro: sempre 120 na tela e sem edição (nunca sai PATCH desses campos).
  const { fixos } = regrasAtributos(raca);
  return (
    <Card titulo="Atributos">
      <div className={`${GRADE} border-b border-wi-ink pb-1 font-mono text-xs uppercase tracking-rotulo text-wi-graphite`}>
        <span>Atributo</span>
        <span className="text-center">Efetivo</span>
        <span className="text-center">½</span>
        <span className="text-center">⅕</span>
      </div>

      {ORDEM.map((k) => {
        const fixo = k in fixos;
        const valor = fixo ? fixos[k] : (base[k] ?? 0);
        const ef = efetivos[k] ?? valor;
        return (
          <div key={k} className={`${GRADE} border-b border-wi-line py-1.5 text-base`}>
            <span>
              <b className="font-medium">{k}</b>{" "}
              <small className="font-mono text-xs text-wi-graphite">{NOMES_ATRIBUTOS[k]}</small>
              {fixo && (
                <small className="block font-mono text-xs uppercase tracking-rotulo text-wi-graphite">
                  Valor não alterável · Vampiros
                </small>
              )}
            </span>
            <span className="flex items-center justify-center font-mono text-sm">
              <span className="text-wi-graphite">(</span>
              {editavel && !fixo ? (
                <CampoNumero
                  valor={valor}
                  min={0}
                  max={999}
                  rotulo={`Valor de ${k}`}
                  onConfirmar={(v) => alterar(`atributos.${k}`, v)}
                  className="w-9"
                />
              ) : (
                <span className="text-wi-graphite">{valor}</span>
              )}
              <span className="text-wi-graphite">)</span>
              <b className="ml-1.5 text-base text-[var(--ac-p)]">{ef}</b>
            </span>
            <span className="text-center font-mono text-sm">{metade(ef)}</span>
            <span className="text-center font-mono text-sm">{quinto(ef)}</span>
          </div>
        );
      })}
    </Card>
  );
}