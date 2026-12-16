import {
    WebhookClient,
    WebhookResponse
} from '../../../application/ports/salida/WebhookClient.js';

export class HttpWebhookClient implements WebhookClient {

    async enviar(
        url: string,
        payload: object
    ): Promise<WebhookResponse> {

        const respuesta = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(5000)
        });

        const body = await respuesta.json().catch(() => null);

        console.log('Respuesta recibida del webhook:', {
            status: respuesta.status,
            body
        });

        if (!respuesta.ok) {
            throw new Error(
                `Error HTTP ${respuesta.status}: ${JSON.stringify(body)}`
            );
        }

        return {
            status: respuesta.status,
            body
        };
    }
}