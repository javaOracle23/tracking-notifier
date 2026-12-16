
import { WebhookClient } from '../../../application/ports/salida/WebhookClient.js';

/**
 * Adaptador que simula el envío de notificaciones webhook.
 *
 * Se utiliza durante las pruebas del microservicio.
 * No realiza peticiones HTTP reales.
 */
export class SimulatedWebhookClient implements WebhookClient {

    /**
     * Simula el envío de una notificación.
     *
     * La propiedad simulacion es exclusivamente de pruebas.
     */
    async enviar(url: string, payload: object): Promise<void> {

        const datos = payload as {
            simulacion?: string;
            intento?: number;
        };

        const escenario = datos.simulacion ?? 'EXITO';
        const intento = datos.intento ?? 1;

        console.log('Simulando envío de webhook:', {
            url,
            escenario,
            intento
        });

        switch (escenario) {

            case 'EXITO':
                console.log('Webhook enviado correctamente.');
                return;

            case 'ERROR_TEMPORAL':
                if (intento <= 2) {
                    throw new Error('Error temporal simulado del webhook.');
                }

                console.log('Webhook recuperado correctamente.');
                return;

            case 'TIMEOUT':
                await new Promise<void>(resolve =>
                    setTimeout(resolve, 6000)
                );
                return;

            case 'ERROR_PERMANENTE':
                throw new Error('Error permanente simulado del webhook.');

            default:
                throw new Error(
                    `Escenario de simulación no válido: ${escenario}`
                );
        }
    }
}
