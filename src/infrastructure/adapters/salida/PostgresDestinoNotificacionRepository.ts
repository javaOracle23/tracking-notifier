
import { Pool, PoolClient, QueryResultRow } from 'pg';

import { DestinoNotificacion } from '../../../domain/entities/DestinoNotificacion.js';
import { DestinoNotificacionRepository } from '../../../application/ports/salida/DestinoNotificacionRepository.js';

/**
 * Representa un registro de destino de notificación
 * obtenido desde PostgreSQL.
 */
interface DestinoNotificacionRow extends QueryResultRow {
    id_destino: string;
    id_cliente: string;
    nombre: string;
    url: string;
    activo: boolean;
    fecha_creacion: Date;
    creado_por: string | null;
    fecha_actualizacion: Date | null;
    actualizado_por: string | null;
}

/**
 * Implementa el repositorio de destinos de notificación
 * utilizando PostgreSQL como mecanismo de persistencia.
 *
 * Puede trabajar con un Pool para operaciones independientes
 * o con un PoolClient para operaciones transaccionales.
 */
export class PostgresDestinoNotificacionRepository
    implements DestinoNotificacionRepository {

    constructor(
        private readonly conexion: Pool | PoolClient
    ) {}

    /**
     * Convierte un registro de PostgreSQL en una entidad
     * del dominio DestinoNotificacion.
     *
     * @param row Registro obtenido de la base de datos.
     * @returns Entidad del dominio.
     */
    private mapearEntidad(
        row: DestinoNotificacionRow
    ): DestinoNotificacion {

        return new DestinoNotificacion(
            row.id_destino,
            row.id_cliente,
            row.nombre,
            row.url,
            row.activo,
            row.fecha_creacion,
            row.creado_por,
            row.fecha_actualizacion,
            row.actualizado_por
        );
    }

    /**
     * Consulta los destinos de notificación activos
     * asociados a un cliente.
     *
     * @param idCliente Identificador del cliente (tenant).
     * @returns Lista de destinos activos.
     */
    async buscarActivosPorCliente(
        idCliente: string
    ): Promise<DestinoNotificacion[]> {

        const resultado = await this.conexion.query<DestinoNotificacionRow>(
            `SELECT
                id_destino,
                id_cliente,
                nombre,
                url,
                activo,
                fecha_creacion,
                creado_por,
                fecha_actualizacion,
                actualizado_por
             FROM destinos_notificacion
             WHERE id_cliente = $1
               AND activo = TRUE
             ORDER BY fecha_creacion DESC`,
            [idCliente]
        );

        return resultado.rows.map(row => this.mapearEntidad(row));
    }

    /**
     * Registra un nuevo destino de notificación.
     *
     * El identificador es generado automáticamente
     * por PostgreSQL.
     *
     * @param destino Entidad que se desea guardar.
     * @returns Destino registrado con su identificador.
     */
    async guardar(
        destino: DestinoNotificacion
    ): Promise<DestinoNotificacion> {

        const resultado = await this.conexion.query<DestinoNotificacionRow>(
            `INSERT INTO destinos_notificacion (
                id_cliente,
                nombre,
                url,
                activo,
                creado_por
             )
             VALUES ($1, $2, $3, $4, $5)
             RETURNING
                id_destino,
                id_cliente,
                nombre,
                url,
                activo,
                fecha_creacion,
                creado_por,
                fecha_actualizacion,
                actualizado_por`,
            [
                destino.idCliente,
                destino.nombre,
                destino.url,
                destino.activo,
                destino.creadoPor
            ]
        );

        return this.mapearEntidad(resultado.rows[0]);
    }

    /**
     * Busca un destino de notificación por su identificador.
     *
     * @param idDestino Identificador único del destino.
     * @returns Destino encontrado o null si no existe.
     */
    async buscarPorId(
        idDestino: string
    ): Promise<DestinoNotificacion | null> {

        const resultado = await this.conexion.query<DestinoNotificacionRow>(
            `SELECT
                id_destino,
                id_cliente,
                nombre,
                url,
                activo,
                fecha_creacion,
                creado_por,
                fecha_actualizacion,
                actualizado_por
             FROM destinos_notificacion
             WHERE id_destino = $1`,
            [idDestino]
        );

        if (resultado.rows.length === 0) {
            return null;
        }

        return this.mapearEntidad(resultado.rows[0]);
    }
}
