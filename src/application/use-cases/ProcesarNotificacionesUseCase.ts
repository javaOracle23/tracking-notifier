
import { Notificacion } from '../../domain/entities/Notificacion.js';
import { NotificacionRepository } from '../ports/salida/NotificacionRepository.js';
import { DestinoNotificacionRepository } from '../ports/salida/DestinoNotificacionRepository.js';
import { WebhookClient } from '../ports/salida/WebhookClient.js';

/**
 * Coordina el procesamiento de las notificaciones pendientes.
 *
 * Reclama las notificaciones disponibles, consulta el destino
 * configurado por cada cliente y realiza el envío mediante
 * el webhook correspondiente.
 */
export class ProcesarNotificacionesUseCase {

    constructor(
        private readonly notificacionRepository: NotificacionRepository,
        private readonly destinoRepository: DestinoNotificacionRepository,
        private readonly webhookClient: WebhookClient
    ) {}

    /**
     * Reclama y procesa las notificaciones pendientes.
     *
     * @returns Lista de notificaciones reclamadas para procesamiento.
     */
    async ejecutar(): Promise<Notificacion[]> {

        // 1. Reclamar hasta 10 notificaciones pendientes.
        const notificaciones =
            await this.notificacionRepository.reclamarPendientes(10);

        // 2. Procesar cada notificación.
        for (const notificacion of notificaciones) {

            try {

                // 3. Consultar el destino asociado a la notificación.
                const destino =
                    await this.destinoRepository.buscarPorId(
                        notificacion.idDestino
                    );

                // 4. Verificar que el destino exista y esté activo.
                if (!destino || !destino.activo) {
                    throw new Error(
                        'El destino de notificación no existe o está inactivo.'
                    );
                }

                // 5. Enviar la notificación al webhook del cliente.
                await this.webhookClient.enviar(
                    destino.url,
                    {
                        idNotificacion: notificacion.idNotificacion,
                        idEvento: notificacion.idEvento
                    }
                );

                // 6. Marcar la notificación como enviada.
                await this.notificacionRepository.actualizarEstado(
                    notificacion.idNotificacion,
                    'ENVIADA',
                    notificacion.intentos + 1,
                    null,
                    null,
                    new Date()
                );

            } catch (error) {

                // 7. Registrar el error del intento de envío.
                const mensajeError =
                    error instanceof Error
                        ? error.message
                        : 'Error desconocido al enviar el webhook.';

                await this.notificacionRepository.actualizarEstado(
                    notificacion.idNotificacion,
                    'FALLIDA',
                    notificacion.intentos + 1,
                    null,
                    mensajeError,
                    null
                );
            }
        }

        return notificaciones;
    }
}
