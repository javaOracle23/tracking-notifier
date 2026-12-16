
import { Notificacion } from '../../domain/entities/Notificacion.js';

import { NotificacionRepository } from '../ports/salida/NotificacionRepository.js';
import { EventoEnvioRepository } from '../ports/salida/EventoEnvioRepository.js';
import { DestinoNotificacionRepository } from '../ports/salida/DestinoNotificacionRepository.js';
import { WebhookClient } from '../ports/salida/WebhookClient.js';
import { EscenarioSimulacionStore } from '../ports/salida/EscenarioSimulacionStore.js';

/**
 * Coordina el procesamiento y envío de notificaciones webhook.
 *
 * Reclama notificaciones pendientes, intenta enviarlas y
 * programa nuevos intentos cuando ocurre un error.
 */
export class ProcesarNotificacionesWorker {

    private readonly MAX_INTENTOS = 5;
    private readonly TIMEOUT_MS = 5000;
    private readonly ESPERAS = [1000, 2000, 4000, 8000];

    constructor(
        private readonly notificacionRepository: NotificacionRepository,
        private readonly eventoRepository: EventoEnvioRepository,
        private readonly destinoRepository: DestinoNotificacionRepository,
        private readonly webhookClient: WebhookClient,
        private readonly escenarioStore: EscenarioSimulacionStore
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

            const evento = await this.eventoRepository.buscarPorId(
                notificacion.idEvento
            );

            if (!evento) {
                throw new Error('No se encontró el evento asociado.');
            }

            const destino = await this.destinoRepository.buscarPorId(
                notificacion.idDestino
            );

            if (!destino || !destino.activo) {
                throw new Error(
                    'El destino del webhook no existe o está inactivo.'
                );
            }

            // Consultar el escenario seleccionado desde Postman.
            const simulacion =
                this.escenarioStore.obtener(evento.eventId) ?? 'EXITO';

            // Construir el contenido que recibirá el webhook.
            const payload: Record<string, unknown> = {
                eventId: evento.eventId,
                estado: evento.estado,
                fechaEvento: evento.fechaEvento,
                observacion: evento.observacion,

                // Campos exclusivos de las pruebas.
                simulacion,
                intento
            };

            console.log(
                `Procesando notificación. Escenario: ${simulacion}. Intento: ${intento}`
            );

            await this.enviarConTimeout(destino.url, payload);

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

            await this.registrarFallo(
                notificacion,
                intento,
                error
            );
        }
    }

    /**
     * Ejecuta el envío con un límite máximo de cinco segundos.
     */
    private async enviarConTimeout(
        url: string,
        payload: object
    ): Promise<void> {

        let temporizador: ReturnType<typeof setTimeout>;

        const timeout = new Promise<never>((_, reject) => {
            temporizador = setTimeout(() => {
                reject(
                    new Error('Timeout: el webhook superó los 5 segundos.')
                );
            }, this.TIMEOUT_MS);
        });

        try {
            await Promise.race([
                this.webhookClient.enviar(url, payload),
                timeout
            ]);
        } finally {
            clearTimeout(temporizador!);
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

        const espera = this.ESPERAS[intento - 1];

        const proximoIntento = new Date(
            Date.now() + espera
        );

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
