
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
     * @returns El evento registrado con su identificador interno,
     * o null si ya existía.
     */
    guardar(
        evento: EventoEnvio
    ): Promise<EventoEnvio | null>;

    /**
     * Busca un evento mediante su identificador interno.
     *
     * @param idEvento Identificador UUID del evento.
     * @returns El evento encontrado o null si no existe.
     */
    buscarPorId(
        idEvento: string
    ): Promise<EventoEnvio | null>;


     /**
     * Consulta todos los eventos asociados a un envío.
     *
     * @param idEnvio Identificador interno del envío.
     * @returns Eventos ordenados cronológicamente.
     */
    buscarPorEnvio(
        idEnvio: string
    ): Promise<EventoEnvio[]>;
}
