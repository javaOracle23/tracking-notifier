
import { EscenarioSimulacion } from '../entrada/RegistrarEventoEnvioPort.js';

/**
 * Contrato para almacenar temporalmente los escenarios
 * de simulación asociados a cada evento.
 *
 * Esta información es exclusiva de las pruebas.
 * No se almacena en PostgreSQL.
 */
export interface EscenarioSimulacionStore {

    guardar(
        eventId: string,
        escenario: EscenarioSimulacion
    ): void;

    obtener(eventId: string): EscenarioSimulacion | undefined;

    eliminar(eventId: string): void;
}
