
import express from 'express';

import {
    pool,
    verificarConexion
} from './infrastructure/database/PostgreSQLConnection.js';

import { PostgresDestinoNotificacionRepository } from './infrastructure/adapters/salida/PostgresDestinoNotificacionRepository.js';

import { PostgresNotificacionRepository } from './infrastructure/adapters/salida/PostgresNotificacionRepository.js';

import { PostgresEventoEnvioRepository } from './infrastructure/adapters/salida/PostgresEventoEnvioRepository.js';

import { PostgresEnvioRepository } from './infrastructure/adapters/salida/PostgresEnvioRepository.js';

import { ConfigurarWebhookUseCase } from './application/use-cases/ConfigurarWebhookUseCase.js';

import { ConfigurarWebhookController } from './infrastructure/adapters/entrada/ConfigurarWebhookController.js';

import { RegistrarEventoEnvioUseCase } from './application/use-cases/RegistrarEventoEnvioUseCase.js';

import { RegistrarEventoEnvioController } from './infrastructure/adapters/entrada/RegistrarEventoEnvioController.js';

import { ConsultarHistorialUseCase } from './application/use-cases/ConsultarHistorialUseCase.js';

import { ConsultarHistorialController } from './infrastructure/adapters/entrada/ConsultarHistorialController.js';

import { PostgresUnitOfWork } from './infrastructure/database/PostgresUnitOfWork.js';

import { InMemoryEscenarioSimulacionStore } from './infrastructure/adapters/salida/InMemoryEscenarioSimulacionStore.js';

import { SimulatedWebhookClient } from './infrastructure/adapters/salida/SimulatedWebhookClient.js';

import { ProcesarNotificacionesWorker } from './application/services/ProcesarNotificacionesWorker.js';


const app = express();

// Permite recibir solicitudes con contenido JSON.
app.use(express.json());


// =====================================================
// CONFIGURACIÓN DE REPOSITORIOS Y CASOS DE USO
// =====================================================

// Repositorio de destinos de notificación.
const destinoRepository =
    new PostgresDestinoNotificacionRepository(pool);

// Repositorio de envíos.
const envioRepository =
    new PostgresEnvioRepository(pool);

// Caso de uso para configurar webhooks.
const configurarWebhookUseCase =
    new ConfigurarWebhookUseCase(destinoRepository);

// Controlador para configurar webhooks.
const configurarWebhookController =
    new ConfigurarWebhookController(configurarWebhookUseCase);

// Unidad de trabajo para gestionar transacciones.
const unitOfWork = new PostgresUnitOfWork();

// Almacén temporal de escenarios de simulación.
const escenarioStore = new InMemoryEscenarioSimulacionStore();

// Caso de uso para registrar eventos de envío.
const registrarEventoUseCase =
    new RegistrarEventoEnvioUseCase(
        unitOfWork,
        escenarioStore
    );

// Controlador para registrar eventos.
const registrarEventoController =
    new RegistrarEventoEnvioController(registrarEventoUseCase);


// =====================================================
// CONFIGURACIÓN DEL WORKER DE NOTIFICACIONES
// =====================================================

// Repositorio de notificaciones.
const notificacionRepository =
    new PostgresNotificacionRepository(pool);

// Repositorio de eventos de envío.
const eventoRepository =
    new PostgresEventoEnvioRepository(pool);

// Cliente que simula el envío de webhooks.
const webhookClient = new SimulatedWebhookClient();

// Worker encargado de procesar las notificaciones.
const worker = new ProcesarNotificacionesWorker(
    notificacionRepository,
    eventoRepository,
    destinoRepository,
    webhookClient,
    escenarioStore
);

// Evita que dos ciclos del worker se ejecuten simultáneamente.
let procesandoNotificaciones = false;


/**
 * Inicia la revisión periódica de notificaciones pendientes.
 *
 * El worker consulta PostgreSQL cada segundo y procesa
 * las notificaciones cuyo próximo intento ya está disponible.
 */
function iniciarWorker(): void {

    setInterval(async () => {

        // Evitar ejecuciones simultáneas.
        if (procesandoNotificaciones) {
            return;
        }

        procesandoNotificaciones = true;

        try {
            await worker.procesarPendientes();

        } catch (error) {
            console.error(
                'Error al procesar las notificaciones:',
                error
            );

        } finally {
            procesandoNotificaciones = false;
        }

    }, 1000);

    console.log('Worker de notificaciones iniciado.');
}


// =====================================================
// CONFIGURACIÓN DEL CASO DE USO: CONSULTAR HISTORIAL
// =====================================================

// Caso de uso para consultar el estado y los eventos de un envío.
const consultarHistorialUseCase =
    new ConsultarHistorialUseCase(
        envioRepository,
        eventoRepository
    );

// Controlador para consultar el historial.
const consultarHistorialController =
    new ConsultarHistorialController(consultarHistorialUseCase);


// =====================================================
// ENDPOINTS
// =====================================================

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

// Endpoint para registrar eventos de seguimiento de envíos.
app.post('/api/eventos', (req, res) => {
    void registrarEventoController.ejecutar(req, res);
});

// Endpoint para consultar el historial de un envío.
app.get('/api/envios/:numeroGuia/historial', (req, res) => {
    void consultarHistorialController.ejecutar(req, res);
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

            // Activar el procesamiento automático.
            iniciarWorker();
        });

    } catch (error) {

        console.error(
            'Error al iniciar el microservicio:',
            error
        );

        await pool.end();

        process.exitCode = 1;
    }
}

iniciarServidor();
