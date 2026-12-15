
/**
 * Define el contrato para gestionar el procesamiento
 * asíncrono de las notificaciones.
 *
 * Permite separar el registro de eventos del envío
 * de notificaciones a los clientes.
 */
export interface ColaNotificaciones {

    /**
     * Agrega una notificación pendiente para su procesamiento.
     *
     * @param idNotificacion Identificador de la notificación.
     * @returns Una promesa que se resuelve al encolar la notificación.
     */
    encolar(
        idNotificacion: string
    ): Promise<void>;

}
