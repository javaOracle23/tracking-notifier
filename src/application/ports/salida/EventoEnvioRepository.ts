
import { EventoEnvio } from '../../../domain/entities/EventoEnvio.js';

/**
 * Define las operaciones de persistencia relacionadas
 * con los eventos de estado de los envíos.
 *
 * Su implementación concreta estará en infraestructura.
 */
export interface EventoEnvioRepository {

    /**
     * Verifica si un evento ya fue registrado.
     *
     * @param eventId Identificador único del evento recibido.
     * @returns true si el evento existe; false en caso contrario.
     */
    existePorEventId(
        eventId: string
    ): Promise<boolean>;

    /**
     * Guarda un nuevo evento de estado asociado a un envío.
     *
     * @param evento Entidad EventoEnvio que se desea persistir.
     * @returns Una promesa que se resuelve cuando termina el registro.
     */
    guardar(
        evento: EventoEnvio
    ): Promise<void>;

}
