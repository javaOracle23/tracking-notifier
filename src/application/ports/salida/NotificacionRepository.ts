
import { Notificacion } from '../../../domain/entities/Notificacion.js';
import { EstadoNotificacion } from '../../../domain/types/EstadoNotificacion.js';

/**
 * Define las operaciones de persistencia relacionadas
 * con las notificaciones de los eventos de envío.
 *
 * Su implementación concreta estará en la capa de infraestructura.
 */
export interface NotificacionRepository {

    /**
     * Registra una nueva notificación.
     *
     * @param notificacion Entidad Notificacion que se desea guardar.
     * @returns Una promesa que se resuelve al finalizar el registro.
     */
    guardar(
        notificacion: Notificacion
    ): Promise<void>;
  

    /**
     * Actualiza el estado y la información de procesamiento
     * de una notificación.
     *
     * @param idNotificacion Identificador de la notificación.
     * @param estado Nuevo estado de la notificación.
     * @param intentos Número de intentos realizados.
     * @param proximoIntento Fecha programada para el siguiente intento.
     * @param ultimoError Descripción del último error, si existe.
     * @param fechaEnvio Fecha en que se envió correctamente, si aplica.
     * @returns Una promesa que se resuelve al finalizar la actualización.
     */
    actualizarEstado(
        idNotificacion: string,
        estado: EstadoNotificacion,
        intentos: number,
        proximoIntento: Date | null,
        ultimoError: string | null,
        fechaEnvio: Date | null
    ): Promise<void>;

    /**
     * Consulta las notificaciones fallidas pertenecientes a un cliente.
     *
     * @param idCliente Identificador del cliente (tenant).
     * @returns Lista de notificaciones fallidas del cliente.
     */
    buscarFallidasPorCliente(
        idCliente: string
    ): Promise<Notificacion[]>;


    /**
     * Obtiene y reclama las notificaciones pendientes
     * cuyo momento de procesamiento ya llegó.
     *
     * La implementación debe utilizar una transacción
     * y bloqueo de registros para evitar que dos workers
     * procesen la misma notificación.
     *
     * @param limite Cantidad máxima de notificaciones a reclamar.
     * @returns Lista de notificaciones que serán procesadas.
     */
    reclamarPendientes(
        limite: number
    ): Promise<Notificacion[]>;

}
