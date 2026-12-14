import { type FormEvent } from "react";
import type { InitiativeByLocation } from "pages/monitoring/types/initiative";

export function AddNewTopics({
  toInitiative,
}: {
  toInitiative: InitiativeByLocation;
}) {
  const handleTopicsSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    console.log(toInitiative.id);
  };

  return (
    <form onSubmit={(e) => void handleTopicsSubmit(e)}>
      Agregar nuevos indicadores
      <div>
        Recuerda que si ya existe un indicador del tipo del que vas a agregar,
        se crea una nueva versión del indicador
      </div>
      <div>"carajo"</div>
    </form>
  );
}
