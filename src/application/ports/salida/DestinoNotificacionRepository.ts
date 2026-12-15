
import { DestinoNotificacion } from '../../../domain/entities/DestinoNotificacion.js';

/**
 * Define las operaciones de persistencia relacionadas
 * con los destinos de notificación de los clientes.
 *
 * Su implementación concreta estará en la capa de infraestructura.
 */
export interface DestinoNotificacionRepository {

    /**
     * Consulta los destinos de notificación activos de un cliente.
     *
     * @param idCliente Identificador del cliente (tenant).
     * @returns Lista de destinos de notificación activos.
     */
    buscarActivosPorCliente(
        idCliente: string
    ): Promise<DestinoNotificacion[]>;

    /**
     * Guarda un nuevo destino de notificación para un cliente.
     *
     * @param destino Entidad que se desea guardar.
     * @returns El destino registrado con su identificador generado.
     */
    guardar(
        destino: DestinoNotificacion
    ): Promise<DestinoNotificacion>;

    /**
     * Busca un destino de notificación mediante su identificador.
     *
     * @param idDestino Identificador único del destino.
     * @returns El destino encontrado o null si no existe.
     */
    buscarPorId(
        idDestino: string
    ): Promise<DestinoNotificacion | null>;

}
