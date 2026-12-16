
import { Request, Response } from 'express';
import { ConsultarHistorialUseCase } from '../../../application/use-cases/ConsultarHistorialUseCase.js';

/**
 * Controlador HTTP para consultar el historial de un envío.
 */
export class ConsultarHistorialController {

    constructor(
        private readonly consultarHistorialUseCase: ConsultarHistorialUseCase
    ) {}

    /**
     * Consulta el estado actual y los eventos de un envío.
     */
    async ejecutar(req: Request, res: Response): Promise<void> {

        try {
            // 1. Obtener el identificador del cliente.
            const idCliente = req.header('X-Tenant-Id');

            if (!idCliente) {
                res.status(400).json({
                    codigo: 'TENANT_REQUERIDO',
                    mensaje: 'El encabezado X-Tenant-Id es obligatorio.',
                    httpStatus: 400
                });
                return;
            }

           // 2. Obtener y validar el número de guía desde la URL.
            const numeroGuia = req.params.numeroGuia;

            if (typeof numeroGuia !== 'string' || numeroGuia.trim() === '') {
                res.status(400).json({
                    codigo: 'NUMERO_GUIA_REQUERIDO',
                    mensaje: 'El número de guía es obligatorio.',
                    httpStatus: 400
                });
                return;
            }

            // 3. Ejecutar el caso de uso.
            const historial = await this.consultarHistorialUseCase.ejecutar(
                numeroGuia,
                idCliente
            );

            // 4. Devolver el historial.
            res.status(200).json({
                codigo: 'HISTORIAL_ENCONTRADO',
                mensaje: 'Historial del envío consultado correctamente.',
                ...historial,
                httpStatus: 200
            });

        } catch (error) {

            const mensaje = error instanceof Error
                ? error.message
                : 'Error interno del servidor.';

            if (mensaje.includes('No existe un envío')) {
                res.status(404).json({
                    codigo: 'ENVIO_NO_ENCONTRADO',
                    mensaje,
                    httpStatus: 404
                });
                return;
            }

            res.status(500).json({
                codigo: 'ERROR_INTERNO',
                mensaje: 'No fue posible consultar el historial del envío.',
                httpStatus: 500
            });
        }
    }
}
