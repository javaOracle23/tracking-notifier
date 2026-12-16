
import { Request, Response } from 'express';
import { ConfigurarWebhookUseCase } from '../../../application/use-cases/ConfigurarWebhookUseCase.js';

/**
 * Controlador encargado de recibir las peticiones
 * HTTP para configurar los webhooks de los clientes.
 */
export class ConfigurarWebhookController {

    constructor(
        private readonly configurarWebhookUseCase: ConfigurarWebhookUseCase
    ) {}

    /**
     * Registra un nuevo destino de notificación.
     */
    async ejecutar(req: Request, res: Response): Promise<void> {
        try {
            const idCliente = req.header('X-Tenant-Id');
            const { nombre, url } = req.body;

            if (!idCliente) {
                res.status(400).json({
                    httpStatus: 400,
                    mensaje: 'El encabezado X-Tenant-Id es obligatorio.'
                });
                return;
            }

            const destino = await this.configurarWebhookUseCase.ejecutar(
                idCliente,
                nombre,
                url
            );

            res.status(201).json({
                httpStatus: 201,
                mensaje: 'Webhook configurado correctamente.',
                datos: destino
            });

        } catch (error) {
            res.status(400).json({
                httpStatus: 400,
                mensaje: error instanceof Error
                    ? error.message
                    : 'Error al configurar el webhook.'
            });
        }
    }
}
