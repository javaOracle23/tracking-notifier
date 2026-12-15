
import { Envio } from '../../../domain/entities/Envio.js';

/**
 * Define las operaciones de persistencia necesarias
 * para consultar y actualizar los envíos.
 *
 * Su implementación concreta estará en la capa de infraestructura.
 */
export interface EnvioRepository {

    /**
     * Busca un envío mediante su número de guía,
     * garantizando que pertenezca al cliente indicado.
     *
     * @param numeroGuia Número de guía del envío.
     * @param idCliente Identificador del cliente (tenant).
     * @returns El envío encontrado o null si no existe.
     */
    buscarPorNumeroGuiaYCliente(
        numeroGuia: string,
        idCliente: string
    ): Promise<Envio | null>;

    /**
     * Consulta todos los envíos pertenecientes a un cliente.
     *
     * @param idCliente Identificador del cliente (tenant).
     * @returns Lista de envíos asociados al cliente.
     */
    buscarPorCliente(
        idCliente: string
    ): Promise<Envio[]>;

    /**
     * Actualiza el estado actual de un envío.
     *
     * @param idEnvio Identificador único del envío.
     * @param nuevoEstado Nuevo estado del envío.
     * @returns Una promesa que se resuelve al finalizar la actualización.
     */
    actualizarEstado(
        idEnvio: string,
        nuevoEstado: Envio['estadoActual']
    ): Promise<void>;

}
