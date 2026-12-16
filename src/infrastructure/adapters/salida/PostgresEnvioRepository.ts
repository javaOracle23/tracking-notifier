
import { Pool, PoolClient, QueryResultRow } from 'pg';

import { Envio } from '../../../domain/entities/Envio.js';
import { EnvioRepository } from '../../../application/ports/salida/EnvioRepository.js';

/**
 * Representa un registro de envío obtenido desde PostgreSQL.
 */
interface EnvioRow extends QueryResultRow {
    id_envio: string;
    id_cliente: string;
    numero_guia: string;
    estado_actual: Envio['estadoActual'];
    fecha_creacion: Date;
    creado_por: string | null;
    fecha_actualizacion: Date | null;
    actualizado_por: string | null;
}

/**
 * Implementa el repositorio de envíos utilizando PostgreSQL.
 *
 * Puede trabajar con un Pool para operaciones independientes
 * o con un PoolClient para operaciones transaccionales.
 */
export class PostgresEnvioRepository implements EnvioRepository {

    constructor(
        private readonly conexion: Pool | PoolClient
    ) {}

    /**
     * Convierte un registro de PostgreSQL en una entidad Envio.
     *
     * @param row Registro obtenido de la base de datos.
     * @returns Entidad del dominio.
     */
    private mapearEntidad(row: EnvioRow): Envio {

        return new Envio(
            row.id_envio,
            row.id_cliente,
            row.numero_guia,
            row.estado_actual,
            row.fecha_creacion,
            row.creado_por,
            row.fecha_actualizacion,
            row.actualizado_por
        );
    }

    /**
     * Busca un envío por su número de guía y cliente.
     *
     * La condición por cliente garantiza el aislamiento
     * de información entre tenants.
     *
     * @param numeroGuia Número de guía.
     * @param idCliente Identificador del cliente.
     * @returns Envío encontrado o null.
     */
    async buscarPorNumeroGuiaYCliente(
        numeroGuia: string,
        idCliente: string
    ): Promise<Envio | null> {

        const resultado = await this.conexion.query<EnvioRow>(
            `SELECT
                id_envio,
                id_cliente,
                numero_guia,
                estado_actual,
                fecha_creacion,
                creado_por,
                fecha_actualizacion,
                actualizado_por
             FROM envios
             WHERE numero_guia = $1
               AND id_cliente = $2`,
            [numeroGuia, idCliente]
        );

        if (resultado.rows.length === 0) {
            return null;
        }

        return this.mapearEntidad(resultado.rows[0]);
    }

    /**
     * Busca y bloquea un envío durante una transacción.
     *
     * FOR UPDATE impide que otra transacción modifique
     * la misma fila hasta que finalice la transacción actual.
     *
     * @param numeroGuia Número de guía.
     * @param idCliente Identificador del cliente.
     * @returns Envío encontrado o null.
     */
    async buscarPorNumeroGuiaYClienteParaActualizar(
        numeroGuia: string,
        idCliente: string
    ): Promise<Envio | null> {

        const resultado = await this.conexion.query<EnvioRow>(
            `SELECT
                id_envio,
                id_cliente,
                numero_guia,
                estado_actual,
                fecha_creacion,
                creado_por,
                fecha_actualizacion,
                actualizado_por
             FROM envios
             WHERE numero_guia = $1
               AND id_cliente = $2
             FOR UPDATE`,
            [numeroGuia, idCliente]
        );

        if (resultado.rows.length === 0) {
            return null;
        }

        return this.mapearEntidad(resultado.rows[0]);
    }

    /**
     * Consulta todos los envíos pertenecientes a un cliente.
     *
     * @param idCliente Identificador del cliente.
     * @returns Lista de envíos del cliente.
     */
    async buscarPorCliente(
        idCliente: string
    ): Promise<Envio[]> {

        const resultado = await this.conexion.query<EnvioRow>(
            `SELECT
                id_envio,
                id_cliente,
                numero_guia,
                estado_actual,
                fecha_creacion,
                creado_por,
                fecha_actualizacion,
                actualizado_por
             FROM envios
             WHERE id_cliente = $1
             ORDER BY fecha_creacion DESC`,
            [idCliente]
        );

        return resultado.rows.map(row => this.mapearEntidad(row));
    }

    /**
     * Actualiza el estado actual de un envío.
     *
     * @param idEnvio Identificador del envío.
     * @param nuevoEstado Nuevo estado del envío.
     */
    async actualizarEstado(
        idEnvio: string,
        nuevoEstado: Envio['estadoActual']
    ): Promise<void> {

        await this.conexion.query(
            `UPDATE envios
             SET estado_actual = $1,
                 fecha_actualizacion = NOW()
             WHERE id_envio = $2`,
            [nuevoEstado, idEnvio]
        );
    }
}
