
import { Pool, PoolClient } from 'pg';

import { EventoEnvio } from '../../../domain/entities/EventoEnvio.js';
import { EventoEnvioRepository } from '../../../application/ports/salida/EventoEnvioRepository.js';

/**
 * Implementa las operaciones de persistencia de eventos de envío
 * utilizando PostgreSQL.
 */
export class PostgresEventoEnvioRepository implements EventoEnvioRepository {

    /**
     * Recibe una conexión de PostgreSQL.
     * Puede ser un Pool o un cliente transaccional.
     */
    constructor(
        private readonly conexion: Pool | PoolClient
    ) {}

    /**
     * Verifica si un evento ya fue registrado.
     *
     * @param eventId Identificador único del evento recibido.
     * @returns true si el evento existe; false en caso contrario.
     */
    async existePorEventId(eventId: string): Promise<boolean> {

        const resultado = await this.conexion.query(
            `SELECT 1
             FROM eventos_envio
             WHERE event_id = $1
             LIMIT 1`,
            [eventId]
        );

        return resultado.rowCount !== null && resultado.rowCount > 0;
    }

    /**
     * Guarda un nuevo evento de envío.
     *
     * ON CONFLICT evita duplicados cuando event_id ya existe.
     *
     * @param evento Evento que se desea registrar.
     * @returns La entidad registrada con su identificador interno,
     * o null si el evento ya existía.
     */
    async guardar(evento: EventoEnvio): Promise<EventoEnvio | null> {

        const resultado = await this.conexion.query(
            `INSERT INTO eventos_envio (
                id_envio,
                event_id,
                estado,
                fecha_evento,
                observacion,
                creado_por
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (event_id) DO NOTHING
            RETURNING
                id_evento,
                id_envio,
                event_id,
                estado,
                fecha_evento,
                observacion,
                fecha_recepcion,
                creado_por`,
            [
                evento.idEnvio,
                evento.eventId,
                evento.estado,
                evento.fechaEvento,
                evento.observacion,
                evento.creadoPor
            ]
        );

        // Si no se insertó, el event_id ya estaba registrado.
        if (resultado.rows.length === 0) {
            return null;
        }

        return this.mapearEvento(resultado.rows[0]);
    }

    /**
     * Busca un evento mediante su identificador interno.
     *
     * @param idEvento Identificador UUID del evento.
     * @returns La entidad encontrada o null si no existe.
     */
    async buscarPorId(idEvento: string): Promise<EventoEnvio | null> {

        const resultado = await this.conexion.query(
            `SELECT
                id_evento,
                id_envio,
                event_id,
                estado,
                fecha_evento,
                observacion,
                fecha_recepcion,
                creado_por
             FROM eventos_envio
             WHERE id_evento = $1
             LIMIT 1`,
            [idEvento]
        );

        if (resultado.rows.length === 0) {
            return null;
        }

        return this.mapearEvento(resultado.rows[0]);
    }

    /**
     * Convierte una fila de PostgreSQL en una entidad EventoEnvio.
     */
    private mapearEvento(fila: any): EventoEnvio {

        return new EventoEnvio(
            fila.id_evento,
            fila.id_envio,
            fila.event_id,
            fila.estado,
            new Date(fila.fecha_evento),
            fila.observacion,
            new Date(fila.fecha_recepcion),
            fila.creado_por
        );
    }



    /**
     * Consulta todos los eventos asociados a un envío.
     *
     * Los eventos se ordenan cronológicamente,
     * desde el más antiguo hasta el más reciente.
     *
     * @param idEnvio Identificador interno del envío.
     * @returns Lista de eventos ordenados por fecha.
     */
    async buscarPorEnvio(idEnvio: string): Promise<EventoEnvio[]> {

        const resultado = await this.conexion.query(
            `SELECT
                id_evento,
                id_envio,
                event_id,
                estado,
                fecha_evento,
                observacion,
                fecha_recepcion,
                creado_por
             FROM eventos_envio
             WHERE id_envio = $1
             ORDER BY fecha_evento ASC, fecha_recepcion ASC`,
            [idEnvio]
        );

        return resultado.rows.map(fila => this.mapearEvento(fila));
    }

}
