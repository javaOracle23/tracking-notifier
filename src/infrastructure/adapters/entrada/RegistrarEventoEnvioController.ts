
import { Request, Response } from 'express';

import {
    RegistrarEventoEnvioPort,
    EscenarioSimulacion
} from '../../../application/ports/entrada/RegistrarEventoEnvioPort.js';

/**
 * Controlador HTTP para registrar eventos de seguimiento.
 *
 * Recibe las solicitudes REST, valida los datos
 * y delega la operación al caso de uso.
 */
export class RegistrarEventoEnvioController {

    constructor(
        private readonly registrarEventoUseCase: RegistrarEventoEnvioPort
    ) {}

    /**
     * Procesa una solicitud HTTP para registrar un evento.
     */
    async ejecutar(req: Request, res: Response): Promise<void> {

        try {

            // 1. Obtener el identificador del tenant.
            const idCliente = req.header('X-Tenant-Id');

            if (!idCliente) {
                res.status(400).json({
                    codigo: 'TENANT_REQUERIDO',
                    mensaje: 'El header X-Tenant-Id es obligatorio.',
                    httpStatus: 400
                });
                return;
            }

            // 2. Obtener los datos de la petición.
            const {
                numeroGuia,
                eventId,
                estado,
                fechaEvento,
                observacion,
                simulacion
            } = req.body;

            if (!numeroGuia || !eventId || !estado || !fechaEvento) {
                res.status(400).json({
                    codigo: 'DATOS_INCOMPLETOS',
                    mensaje: 'Faltan datos obligatorios del evento.',
                    httpStatus: 400
                });
                return;
            }

            // 3. Validar el escenario de simulación.
            const escenariosPermitidos: EscenarioSimulacion[] = [
                'EXITO',
                'ERROR_TEMPORAL',
                'TIMEOUT',
                'ERROR_PERMANENTE'
            ];

            if (
                simulacion !== undefined &&
                !escenariosPermitidos.includes(simulacion)
            ) {
                res.status(400).json({
                    codigo: 'ESCENARIO_INVALIDO',
                    mensaje: 'Escenario de simulación no válido.',
                    escenariosPermitidos,
                    httpStatus: 400
                });
                return;
            }

            // 4. Convertir y validar la fecha.
            const fecha = new Date(fechaEvento);

            if (Number.isNaN(fecha.getTime())) {
                res.status(400).json({
                    codigo: 'FECHA_INVALIDA',
                    mensaje: 'La fecha del evento no tiene un formato válido.',
                    httpStatus: 400
                });
                return;
            }

            // 5. Ejecutar el caso de uso.
            const resultado = await this.registrarEventoUseCase.ejecutar({
                idCliente,
                numeroGuia,
                eventId,
                estado,
                fechaEvento: fecha,
                observacion,
                simulacion
            });

            // 6. Evento duplicado.
            if (resultado === 'DUPLICADO') {
                res.status(200).json({
                    codigo: 'EVENTO_DUPLICADO',
                    mensaje: 'El evento ya había sido registrado.',
                    eventId,
                    resultado,
                    httpStatus: 200
                });
                return;
            }

            // 7. Evento nuevo aceptado.
            res.status(202).json({
                codigo: 'EVENTO_ACEPTADO',
                mensaje: 'Evento registrado correctamente. La notificación será procesada de forma asíncrona.',
                eventId,
                resultado,
                simulacion: simulacion ?? 'EXITO',
                httpStatus: 202
            });

        } catch (error) {

            const mensaje = error instanceof Error
                ? error.message
                : 'Error interno al registrar el evento.';

            // 8. Estado terminal: conflicto.
            if (mensaje.includes('no puede cambiar de estado')) {
                res.status(409).json({
                    codigo: 'ESTADO_TERMINAL',
                    mensaje,
                    httpStatus: 409
                });
                return;
            }

            // 9. Envío no encontrado para el cliente.
            if (mensaje.includes('No existe un envío')) {
                res.status(404).json({
                    codigo: 'ENVIO_NO_ENCONTRADO',
                    mensaje,
                    httpStatus: 404
                });
                return;
            }

            // 10. Error de validación.
            if (
                mensaje.includes('Faltan datos obligatorios') ||
                mensaje.includes('fecha del evento no es válida')
            ) {
                res.status(400).json({
                    codigo: 'DATOS_INVALIDOS',
                    mensaje,
                    httpStatus: 400
                });
                return;
            }

            // 11. Error inesperado.
            console.error('Error al registrar evento:', error);

            res.status(500).json({
                codigo: 'ERROR_INTERNO',
                mensaje: 'Error interno al registrar el evento.',
                httpStatus: 500
            });
        }
    }
}
