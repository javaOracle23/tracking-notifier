
import { EstadoEnvio } from '../../../domain/types/EstadoEnvio.js';

/**
 * Escenarios disponibles para probar el envío de notificaciones.
 */
export type EscenarioSimulacion =
    | 'EXITO'
    | 'ERROR_TEMPORAL'
    | 'TIMEOUT'
    | 'ERROR_PERMANENTE';

/**
 * Resultado de la operación de registro de un evento.
 */
export type ResultadoRegistroEvento =
    | 'REGISTRADO'
    | 'DUPLICADO';

/**
 * Datos necesarios para registrar un evento de seguimiento.
 */
export interface RegistrarEventoEnvioDTO {
    idCliente: string;
    numeroGuia: string;
    eventId: string;
    estado: EstadoEnvio;
    fechaEvento: Date;
    observacion?: string;

    /**
     * Escenario opcional para probar los reintentos del webhook.
     * No se almacena en PostgreSQL.
     */
    simulacion?: EscenarioSimulacion;
}

/**
 * Contrato de entrada para registrar eventos de envío.
 */
export interface RegistrarEventoEnvioPort {

    /**
     * Registra un evento de seguimiento.
     *
     * @returns REGISTRADO si el evento es nuevo.
     * @returns DUPLICADO si el evento ya existe.
     */
    ejecutar(
        datos: RegistrarEventoEnvioDTO
    ): Promise<ResultadoRegistroEvento>;
}
