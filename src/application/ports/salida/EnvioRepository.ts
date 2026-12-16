
import { Envio } from '../../../domain/entities/Envio.js';

/**
 * Define las operaciones de persistencia de los envíos.
 */
export interface EnvioRepository {

    /**
     * Busca un envío por número de guía y cliente.
     */
    buscarPorNumeroGuiaYCliente(
        numeroGuia: string,
        idCliente: string
    ): Promise<Envio | null>;

    /**
     * Busca y bloquea un envío durante una transacción.
     *
     * Evita que dos operaciones concurrentes modifiquen
     * simultáneamente el estado del mismo envío.
     */
    buscarPorNumeroGuiaYClienteParaActualizar(
        numeroGuia: string,
        idCliente: string
    ): Promise<Envio | null>;

    /**
     * Busca los envíos pertenecientes a un cliente.
     */
    buscarPorCliente(
        idCliente: string
    ): Promise<Envio[]>;

    /**
     * Actualiza el estado actual de un envío.
     */
    actualizarEstado(
        idEnvio: string,
        nuevoEstado: Envio['estadoActual']
    ): Promise<void>;
}
