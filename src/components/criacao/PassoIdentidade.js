"use client";

import Card from "@/components/campanha/Card";
import Seletor from "@/components/ui/Seletor";
import { RACAS_COM_COR } from "@/lib/ficha-visual";
import { campo, campoNome, rotulo } from "./estilos";

export default function PassoIdentidade({ identidade, onChange }) {
  const mudar = (parte) => onChange({ ...identidade, ...parte });

  return (
    <Card titulo="Identidade">
      <div className="grid gap-5">
        <label className="block">
          <span className={rotulo}>Nome</span>
          <input
            value={identidade.nome}
            onChange={(e) => mudar({ nome: e.target.value })}
            maxLength={120}
            className={campoNome}
            placeholder="Como o personagem se chama"
          />
        </label>

        <label className="block">
          <span className={rotulo}>Ocupação (opcional)</span>
          <input
            value={identidade.ocupacao}
            onChange={(e) => mudar({ ocupacao: e.target.value })}
            maxLength={120}
            className={campo}
            placeholder="Detetive, médico, caçador de recompensas..."
          />
        </label>

        <div>
          <Seletor rotulo="Raça" valor={identidade.raca} opcoes={RACAS_COM_COR} onEscolher={(raca) => mudar({ raca })} />
          <small className="mt-1 block text-xs text-wi-graphite">
            A raça define quais perícias aparecem (o Olfato, por exemplo, é só do Lobisomem). Os bônus dela entram
            depois, direto no valor efetivo.
          </small>
        </div>
      </div>
    </Card>
  );
}
