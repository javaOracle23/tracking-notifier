
import { PoolClient } from 'pg';

import { pool } from './PostgreSQLConnection.js';

import { UnitOfWork } from '../../application/ports/salida/UnitOfWork.js';

import { EnvioRepository } from '../../application/ports/salida/EnvioRepository.js';
import { EventoEnvioRepository } from '../../application/ports/salida/EventoEnvioRepository.js';
import { DestinoNotificacionRepository } from '../../application/ports/salida/DestinoNotificacionRepository.js';
import { NotificacionRepository } from '../../application/ports/salida/NotificacionRepository.js';

import { PostgresEnvioRepository } from '../adapters/salida/PostgresEnvioRepository.js';
import { PostgresEventoEnvioRepository } from '../adapters/salida/PostgresEventoEnvioRepository.js';
import { PostgresDestinoNotificacionRepository } from '../adapters/salida/PostgresDestinoNotificacionRepository.js';
import { PostgresNotificacionRepository } from '../adapters/salida/PostgresNotificacionRepository.js';

/**
 * Implementa las transacciones de PostgreSQL.
 *
 * Garantiza que todos los repositorios utilicen
 * la misma conexión durante una operación.
 */
export class PostgresUnitOfWork implements UnitOfWork {

    /**
     * Ejecuta una operación dentro de una transacción.
     *
     * Si todas las operaciones terminan correctamente,
     * confirma los cambios mediante COMMIT.
     *
     * Si ocurre un error, revierte los cambios mediante ROLLBACK.
     */
    async ejecutar<T>(
        operacion: (repositorios: {
            envios: EnvioRepository;
            eventos: EventoEnvioRepository;
            destinos: DestinoNotificacionRepository;
            notificaciones: NotificacionRepository;
        }) => Promise<T>
    ): Promise<T> {

        const client: PoolClient = await pool.connect();

        try {

            // Iniciar la transacción.
            await client.query('BEGIN');

            // Crear los repositorios con la misma conexión.
            const repositorios = this.crearRepositorios(client);

            // Ejecutar la operación solicitada.
            const resultado = await operacion(repositorios);

            // Confirmar los cambios.
            await client.query('COMMIT');

            return resultado;

        } catch (error) {

            // Revertir los cambios si ocurre un error.
            try {
                await client.query('ROLLBACK');
            } catch (errorRollback) {
                console.error(
                    'Error al revertir la transacción:',
                    errorRollback
                );
            }

            throw error;

        } finally {

            // Liberar la conexión.
            client.release();
        }
    }

    /**
     * Construye los repositorios utilizando
     * el mismo cliente de PostgreSQL.
     */
    private crearRepositorios(client: PoolClient): {
        envios: EnvioRepository;
        eventos: EventoEnvioRepository;
        destinos: DestinoNotificacionRepository;
        notificaciones: NotificacionRepository;
    } {

        return {
            envios: new PostgresEnvioRepository(client),
            eventos: new PostgresEventoEnvioRepository(client),
            destinos: new PostgresDestinoNotificacionRepository(client),
            notificaciones: new PostgresNotificacionRepository(client)
        };
    }
}
