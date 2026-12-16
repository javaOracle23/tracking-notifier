
import { EscenarioSimulacion } from '../../../application/ports/entrada/RegistrarEventoEnvioPort.js';

import { EscenarioSimulacionStore } from '../../../application/ports/salida/EscenarioSimulacionStore.js';

/**
 * Almacena en memoria los escenarios de simulación
 * asociados a los eventos durante las pruebas.
 *
 * No utiliza PostgreSQL.
 */
export class InMemoryEscenarioSimulacionStore
    implements EscenarioSimulacionStore {

    private readonly escenarios = new Map<string, EscenarioSimulacion>();

    guardar(eventId: string, escenario: EscenarioSimulacion): void {
        this.escenarios.set(eventId, escenario);
    }

    obtener(eventId: string): EscenarioSimulacion | undefined {
        return this.escenarios.get(eventId);
    }

    eliminar(eventId: string): void {
        this.escenarios.delete(eventId);
    }
}
