
import { Pool, PoolClient } from 'pg';

import { Notificacion } from '../../../domain/entities/Notificacion.js';
import { EstadoNotificacion } from '../../../domain/types/EstadoNotificacion.js';
import { NotificacionRepository } from '../../../application/ports/salida/NotificacionRepository.js';

/**
 * Implementa las operaciones de persistencia de notificaciones
 * utilizando PostgreSQL.
 */
export class PostgresNotificacionRepository implements NotificacionRepository {

    constructor(
        private readonly conexion: Pool | PoolClient
    ) {}

    /**
     * Guarda una notificación asociada a un evento y a un destino.
     */
    async guardar(notificacion: Notificacion): Promise<void> {

        await this.conexion.query(
            `INSERT INTO notificaciones (
                id_evento,
                id_destino,
                estado,
                intentos,
                proximo_intento,
                ultimo_error,
                fecha_actualizacion,
                fecha_envio
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
                notificacion.idEvento,
                notificacion.idDestino,
                notificacion.estado,
                notificacion.intentos,
                notificacion.proximoIntento,
                notificacion.ultimoError,
                notificacion.fechaActualizacion,
                notificacion.fechaEnvio
            ]
        );
    }

    /**
     * Actualiza el estado y los datos del último intento
     * de envío de una notificación.
     */
    async actualizarEstado(
        idNotificacion: string,
        estado: EstadoNotificacion,
        intentos: number,
        proximoIntento: Date | null,
        ultimoError: string | null,
        fechaEnvio: Date | null
    ): Promise<void> {

        await this.conexion.query(
            `UPDATE notificaciones
             SET estado = $1,
                 intentos = $2,
                 proximo_intento = $3,
                 ultimo_error = $4,
                 fecha_envio = $5,
                 fecha_actualizacion = NOW()
             WHERE id_notificacion = $6`,
            [
                estado,
                intentos,
                proximoIntento,
                ultimoError,
                fechaEnvio,
                idNotificacion
            ]
        );
    }

    /**
     * Consulta las notificaciones fallidas de un cliente.
     *
     * La relación se realiza mediante:
     * notificaciones -> eventos_envio -> envios.
     *
     * No se utiliza id_cliente en notificaciones porque
     * esa columna no existe en el modelo de datos.
     */
    async buscarFallidasPorCliente(
        idCliente: string
    ): Promise<Notificacion[]> {

        const resultado = await this.conexion.query(
            `SELECT n.*
             FROM notificaciones n
             INNER JOIN eventos_envio ev
                ON ev.id_evento = n.id_evento
             INNER JOIN envios e
                ON e.id_envio = ev.id_envio
             WHERE e.id_cliente = $1
               AND n.estado = 'FALLIDA'
             ORDER BY n.fecha_creacion DESC`,
            [idCliente]
        );

        return resultado.rows.map(fila => this.mapearNotificacion(fila));
    }

    /**
     * Reclama notificaciones pendientes para su procesamiento.
     *
     * FOR UPDATE SKIP LOCKED permite que varios trabajadores
     * procesen notificaciones sin reclamar la misma fila.
     *
     * El cambio a PROCESANDO se realiza en la misma sentencia.
     */
    async reclamarPendientes(
        limite: number
    ): Promise<Notificacion[]> {

        const resultado = await this.conexion.query(
            `WITH pendientes AS (
                SELECT id_notificacion
                FROM notificaciones
                WHERE estado = 'PENDIENTE'
                  AND (
                    proximo_intento IS NULL
                    OR proximo_intento <= NOW()
                  )
                ORDER BY fecha_creacion
                LIMIT $1
                FOR UPDATE SKIP LOCKED
            )
            UPDATE notificaciones n
            SET estado = 'PROCESANDO',
                fecha_actualizacion = NOW()
            FROM pendientes p
            WHERE n.id_notificacion = p.id_notificacion
            RETURNING n.*`,
            [limite]
        );

        return resultado.rows.map(fila => this.mapearNotificacion(fila));
    }

    /**
     * Convierte una fila de PostgreSQL en una entidad Notificacion.
     */
    private mapearNotificacion(fila: any): Notificacion {

        return new Notificacion(
            fila.id_notificacion,
            fila.id_evento,
            fila.id_destino,
            fila.estado as EstadoNotificacion,
            fila.intentos,
            fila.proximo_intento ? new Date(fila.proximo_intento) : null,
            fila.ultimo_error,
            new Date(fila.fecha_creacion),
            fila.fecha_actualizacion
                ? new Date(fila.fecha_actualizacion)
                : null,
            fila.fecha_envio
                ? new Date(fila.fecha_envio)
                : null
        );
    }
}
