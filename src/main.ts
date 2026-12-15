
import express from 'express';

import { pool, verificarConexion } from './infrastructure/database/PostgreSQLConnection.js';

import { PostgresDestinoNotificacionRepository } from './infrastructure/adapters/salida/PostgresDestinoNotificacionRepository.js';

import { ConfigurarWebhookUseCase } from './application/use-cases/ConfigurarWebhookUseCase.js';

import { ConfigurarWebhookController } from './infrastructure/adapters/entrada/ConfigurarWebhookController.js';

const app = express();

// Permite recibir solicitudes con contenido JSON.
app.use(express.json());

// Crear el repositorio utilizando el pool de PostgreSQL.
const destinoRepository =
    new PostgresDestinoNotificacionRepository(pool);

// Inyectar el repositorio en el caso de uso.
const configurarWebhookUseCase =
    new ConfigurarWebhookUseCase(destinoRepository);

// Inyectar el caso de uso en el controlador.
const configurarWebhookController =
    new ConfigurarWebhookController(configurarWebhookUseCase);

// Endpoint para verificar el estado del microservicio.
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Tracking Notifier funcionando correctamente'
    });
});

// Endpoint para configurar un webhook de notificaciones.
app.post('/webhooks', (req, res) => {
    void configurarWebhookController.ejecutar(req, res);
});

// Puerto donde escuchará el servidor.
const PORT = Number(process.env.PORT) || 3000;

/**
 * Inicia el microservicio después de verificar
 * la conexión con PostgreSQL.
 */
async function iniciarServidor(): Promise<void> {
    try {
        await verificarConexion();

        app.listen(PORT, () => {
            console.log(
                `Tracking Notifier ejecutándose en puerto ${PORT}`
            );
        });

    } catch (error) {
        console.error('Error al iniciar el microservicio:', error);
        await pool.end();
        process.exitCode = 1;
    }
}

iniciarServidor();
