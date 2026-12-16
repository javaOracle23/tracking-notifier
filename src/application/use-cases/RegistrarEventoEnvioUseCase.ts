
import {
    RegistrarEventoEnvioPort,
    RegistrarEventoEnvioDTO
} from '../ports/entrada/RegistrarEventoEnvioPort.js';

import { UnitOfWork } from '../ports/salida/UnitOfWork.js';

import { EscenarioSimulacionStore } from '../ports/salida/EscenarioSimulacionStore.js';

import { EventoEnvio } from '../../domain/entities/EventoEnvio.js';
import { Notificacion } from '../../domain/entities/Notificacion.js';

/**
 * Resultado de la operación de registro de un evento.
 */
export type ResultadoRegistroEvento = 'REGISTRADO' | 'DUPLICADO';

/**
 * Implementa el caso de uso para registrar eventos de seguimiento.
 *
 * Coordina el registro del evento, la actualización del envío
 * y la creación de notificaciones para los destinos activos.
 */
export class RegistrarEventoEnvioUseCase
    implements RegistrarEventoEnvioPort {

    constructor(
        private readonly unitOfWork: UnitOfWork,
        private readonly escenarioStore: EscenarioSimulacionStore
    ) {}

    /**
     * Registra un evento de seguimiento de un envío.
     *
     * @returns REGISTRADO si el evento es nuevo.
     * @returns DUPLICADO si el evento ya fue registrado.
     */
    async ejecutar(
        datos: RegistrarEventoEnvioDTO
    ): Promise<ResultadoRegistroEvento> {

        // 1. Validar los datos recibidos.
        if (
            !datos.idCliente ||
            !datos.numeroGuia ||
            !datos.eventId ||
            !datos.estado ||
            !datos.fechaEvento ||
            Number.isNaN(datos.fechaEvento.getTime())
        ) {
            throw new Error(
                'Faltan datos obligatorios o la fecha del evento no es válida.'
            );
        }

        // 2. Definir el escenario de simulación.
        const escenario = datos.simulacion ?? 'EXITO';

        // 3. Ejecutar las operaciones en una transacción.
        try {

            const resultado = await this.unitOfWork.ejecutar(
                async (repositorios): Promise<ResultadoRegistroEvento> => {

                    // 4. Verificar si el evento ya fue registrado.
                    const eventoExistente =
                        await repositorios.eventos.existePorEventId(
                            datos.eventId
                        );

                    if (eventoExistente) {
                        console.log(
                            `Evento duplicado detectado: ${datos.eventId}`
                        );

                        return 'DUPLICADO';
                    }

                    // 5. Buscar y bloquear el envío durante la transacción.
                    const envio =
                        await repositorios.envios.buscarPorNumeroGuiaYClienteParaActualizar(
                            datos.numeroGuia,
                            datos.idCliente
                        );

                    if (!envio) {
                        throw new Error(
                            'No existe un envío con esa guía para este cliente.'
                        );
                    }

                    // 6. Validar los estados terminales.
                    const estadosTerminales = ['ENTREGADA', 'DEVUELTA'];

                    if (
                        estadosTerminales.includes(envio.estadoActual) &&
                        envio.estadoActual !== datos.estado
                    ) {
                        throw new Error(
                            `El envío está ${envio.estadoActual} y no puede cambiar de estado.`
                        );
                    }

                    // 7. Crear la entidad del evento.
                    const evento = new EventoEnvio(
                        '',
                        envio.idEnvio,
                        datos.eventId,
                        datos.estado,
                        datos.fechaEvento,
                        datos.observacion ?? null,
                        new Date(),
                        'sistema'
                    );

                    // 8. Guardar el evento.
                    const eventoRegistrado =
                        await repositorios.eventos.guardar(evento);

                    if (!eventoRegistrado) {
                        console.log(
                            `Evento duplicado detectado: ${datos.eventId}`
                        );

                        return 'DUPLICADO';
                    }

                    // 9. Actualizar el estado solamente si cambió.
                    if (envio.estadoActual !== datos.estado) {
                        await repositorios.envios.actualizarEstado(
                            envio.idEnvio,
                            datos.estado
                        );
                    }

                    // 10. Buscar los destinos activos del cliente.
                    const destinos =
                        await repositorios.destinos.buscarActivosPorCliente(
                            datos.idCliente
                        );

                    // 11. Crear una notificación por cada destino activo.
                    for (const destino of destinos) {

                        const notificacion = new Notificacion(
                            '',
                            eventoRegistrado.idEvento,
                            destino.idDestino,
                            'PENDIENTE',
                            0,
                            null,
                            null,
                            new Date(),
                            null,
                            null
                        );

                        await repositorios.notificaciones.guardar(
                            notificacion
                        );
                    }

                    // 12. Asociar el escenario al evento.
                    // Se hace antes del COMMIT para que esté disponible
                    // cuando el worker encuentre las notificaciones.
                    this.escenarioStore.guardar(
                        datos.eventId,
                        escenario
                    );

                    return 'REGISTRADO';
                }
            );

            return resultado;

        } catch (error) {

            // Si la transacción falla, eliminar el escenario temporal.
            this.escenarioStore.eliminar(datos.eventId);

            throw error;
        }
    }
}
