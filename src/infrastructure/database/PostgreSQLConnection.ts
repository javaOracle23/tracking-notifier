
import dotenv from 'dotenv';
import { Pool } from 'pg';

// Cargar las variables de entorno.
dotenv.config();

/**
 * Obtiene una variable de entorno obligatoria.
 *
 * @param nombre Nombre de la variable.
 * @returns Valor configurado en el archivo .env.
 */
function obtenerVariable(nombre: string): string {
    const valor = process.env[nombre];

    if (!valor) {
        throw new Error(
            `La variable de entorno ${nombre} no está definida.`
        );
    }

    return valor;
}

/**
 * Pool de conexiones compartido con PostgreSQL.
 */
export const pool = new Pool({
    host: obtenerVariable('DB_HOST'),
    port: Number(obtenerVariable('DB_PORT')),
    database: obtenerVariable('DB_NAME'),
    user: obtenerVariable('DB_USER'),
    password: obtenerVariable('DB_PASSWORD')
});

/**
 * Verifica que exista conexión con PostgreSQL.
 */
export async function verificarConexion(): Promise<void> {
    const resultado = await pool.query('SELECT NOW()');

    console.log(
        'Conexión a PostgreSQL exitosa:',
        resultado.rows[0].now
    );
}
