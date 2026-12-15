/**
 * Define el contrato para realizar solicitudes HTTP
 * a los webhooks configurados por los clientes.
 *
 * Su implementación concreta estará en infraestructura.
 */
export interface WebhookClient {

    /**
     * Envía una notificación al webhook del cliente.
     *
     * @param url Dirección del webhook configurado por el cliente.
     * @param payload Información del evento que se notificará.
     * @returns Una promesa que se resuelve cuando finaliza el envío.
     */
    enviar(
        url: string,
        payload: object
    ): Promise<void>;
}