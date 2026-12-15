
import { DestinoNotificacion } from '../../domain/entities/DestinoNotificacion.js';
import { DestinoNotificacionRepository } from '../ports/salida/DestinoNotificacionRepository.js';

/**
 * Permite configurar el webhook de un cliente (tenant).
 *
 * Registra la URL a la que se enviarán las notificaciones
 * relacionadas con los eventos de sus envíos.
 */
export class ConfigurarWebhookUseCase {

    constructor(
        private readonly destinoRepository: DestinoNotificacionRepository
    ) {}

    /**
     * Registra un nuevo destino de notificación para un cliente.
     *
     * @param idCliente Identificador del cliente (tenant).
     * @param nombre Nombre descriptivo del webhook.
     * @param url Dirección URL donde se enviarán las notificaciones.
     * @returns El destino de notificación registrado.
     */
    async ejecutar(
        idCliente: string,
        nombre: string,
        url: string
    ): Promise<DestinoNotificacion> {

        // 1. Validar que los datos obligatorios estén presentes.
        if (!idCliente || !nombre || !url) {
            throw new Error(
                'El identificador del cliente, el nombre y la URL son obligatorios.'
            );
        }

        // 2. Validar que la URL tenga un formato válido.
        let urlValidada: URL;

        try {
            urlValidada = new URL(url);
        } catch {
            throw new Error('La URL del webhook no tiene un formato válido.');
        }

        // 3. Permitir únicamente direcciones HTTPS.
        if (urlValidada.protocol !== 'https:') {
            throw new Error('La URL del webhook debe utilizar HTTPS.');
        }

        // 4. Crear la entidad del destino de notificación.
        const destino = new DestinoNotificacion(
            '',             // El identificador lo genera PostgreSQL.
            idCliente,
            nombre,
            urlValidada.toString(),
            true,
            new Date(),
            'sistema',
            null,
            null
        );

        // 5. Guardar el destino y recuperar el registro persistido.
        const destinoRegistrado =
            await this.destinoRepository.guardar(destino);

        return destinoRegistrado;
    }
}
