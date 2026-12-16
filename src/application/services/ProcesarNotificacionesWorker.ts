
import { Notificacion } from '../../domain/entities/Notificacion.js';

import { NotificacionRepository } from '../ports/salida/NotificacionRepository.js';
import { EventoEnvioRepository } from '../ports/salida/EventoEnvioRepository.js';
import { DestinoNotificacionRepository } from '../ports/salida/DestinoNotificacionRepository.js';
import { WebhookClient } from '../ports/salida/WebhookClient.js';

/**
 * Coordina el procesamiento y envío de notificaciones webhook.
 *
 * Reclama notificaciones pendientes, envía el evento al webhook
 * del cliente, captura su respuesta y programa nuevos intentos
 * cuando ocurre un error.
 */
export class ProcesarNotificacionesWorker {

    private readonly MAX_INTENTOS = 5;

    private readonly ESPERAS = [1000, 2000, 4000, 8000];

    constructor(
        private readonly notificacionRepository: NotificacionRepository,
        private readonly eventoRepository: EventoEnvioRepository,
        private readonly destinoRepository: DestinoNotificacionRepository,
        private readonly webhookClient: WebhookClient
    ) {}

    /**
     * Reclama y procesa un grupo de notificaciones pendientes.
     */
    async procesarPendientes(): Promise<void> {

        const notificaciones =
            await this.notificacionRepository.reclamarPendientes(20);

        for (const notificacion of notificaciones) {
            await this.procesarUna(notificacion);
        }
    }

    /**
     * Procesa una notificación individual.
     */
    private async procesarUna(notificacion: Notificacion): Promise<void> {

        const intento = notificacion.intentos + 1;

        try {

            // Buscar el evento asociado a la notificación.
            const evento = await this.eventoRepository.buscarPorId(
                notificacion.idEvento
            );

            if (!evento) {
                throw new Error('No se encontró el evento asociado.');
            }

            // Buscar el destino webhook del cliente.
            const destino = await this.destinoRepository.buscarPorId(
                notificacion.idDestino
            );

            if (!destino || !destino.activo) {
                throw new Error(
                    'El destino del webhook no existe o está inactivo.'
                );
            }

            // Construir el payload que recibirá el cliente.
            const payload = {
                eventId: evento.eventId,
                estado: evento.estado,
                fechaEvento: evento.fechaEvento,
                observacion: evento.observacion
            };

            console.log(
                `Enviando notificación ${notificacion.idNotificacion}. Intento: ${intento}`
            );

            console.log('URL del webhook:', destino.url);
            console.log('Payload enviado:', payload);

            // Enviar el evento y capturar la respuesta HTTP del webhook.
            const respuesta = await this.webhookClient.enviar(
                destino.url,
                payload
            );

            // Mostrar la respuesta recibida del servicio externo.
            console.log('Respuesta recibida del webhook:');
            console.log('Código HTTP:', respuesta.status);
            console.log('Contenido:', respuesta.body);

            // Registrar el envío exitoso.
            await this.notificacionRepository.actualizarEstado(
                notificacion.idNotificacion,
                'ENVIADA',
                intento,
                null,
                null,
                new Date()
            );

            console.log(
                `Notificación ${notificacion.idNotificacion} enviada correctamente.`
            );

        } catch (error) {

            console.error('Error al enviar la notificación:', error);

            // Registrar el error y programar el siguiente intento.
            await this.registrarFallo(
                notificacion,
                intento,
                error
            );
        }
    }

    /**
     * Registra el fallo y programa el siguiente intento.
     *
     * Después del quinto fallo, la notificación queda FALLIDA.
     */
    private async registrarFallo(
        notificacion: Notificacion,
        intento: number,
        error: unknown
    ): Promise<void> {

        const mensajeError = error instanceof Error
            ? error.message
            : 'Error desconocido al enviar el webhook.';

        // Si se alcanzó el máximo de intentos, marcar como FALLIDA.
        if (intento >= this.MAX_INTENTOS) {

            await this.notificacionRepository.actualizarEstado(
                notificacion.idNotificacion,
                'FALLIDA',
                intento,
                null,
                mensajeError,
                null
            );

            console.error(
                `Notificación ${notificacion.idNotificacion} marcada como FALLIDA.`
            );

            return;
        }

        // Calcular el tiempo de espera antes del siguiente intento.
        const espera = this.ESPERAS[intento - 1];

        const proximoIntento = new Date(
            Date.now() + espera
        );

        // Mantener la notificación pendiente para reintentar.
        await this.notificacionRepository.actualizarEstado(
            notificacion.idNotificacion,
            'PENDIENTE',
            intento,
            proximoIntento,
            mensajeError,
            null
        );

        console.warn(
            `Falló el intento ${intento}. Próximo intento en ${espera / 1000} segundos.`
        );
    }
}
