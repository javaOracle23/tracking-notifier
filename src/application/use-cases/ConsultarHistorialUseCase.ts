
import { EnvioRepository } from '../ports/salida/EnvioRepository.js';
import { EventoEnvioRepository } from '../ports/salida/EventoEnvioRepository.js';
import { Envio } from '../../domain/entities/Envio.js';
import { EventoEnvio } from '../../domain/entities/EventoEnvio.js';

/**
 * Resultado de la consulta del historial de un envío.
 */
export interface HistorialEnvioDTO {
    numeroGuia: string;
    estadoActual: Envio['estadoActual'];
    fechaCreacion: Date;
    eventos: EventoEnvio[];
}

/**
 * Consulta el estado actual y el historial cronológico de un envío.
 */
export class ConsultarHistorialUseCase {

    constructor(
        private readonly envioRepository: EnvioRepository,
        private readonly eventoEnvioRepository: EventoEnvioRepository
    ) {}

    /**
     * Ejecuta la consulta del historial de un envío.
     *
     * @param numeroGuia Número de guía del envío.
     * @param idCliente Identificador del cliente (tenant).
     * @returns Estado actual y eventos del envío.
     */
    async ejecutar(
        numeroGuia: string,
        idCliente: string
    ): Promise<HistorialEnvioDTO> {

        // 1. Buscar el envío perteneciente al cliente.
        const envio = await this.envioRepository
            .buscarPorNumeroGuiaYCliente(numeroGuia, idCliente);

        if (!envio) {
            throw new Error('No existe un envío con ese número de guía para el cliente indicado.');
        }

        // 2. Consultar los eventos asociados al envío.
        const eventos = await this.eventoEnvioRepository
            .buscarPorEnvio(envio.idEnvio);

        // 3. Construir la respuesta del historial.
        return {
            numeroGuia: envio.numeroGuia,
            estadoActual: envio.estadoActual,
            fechaCreacion: envio.fechaCreacion,
            eventos
        };
    }
}
