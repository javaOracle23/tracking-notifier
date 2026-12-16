
import { EnvioRepository } from './EnvioRepository.js';
import { EventoEnvioRepository } from './EventoEnvioRepository.js';
import { DestinoNotificacionRepository } from './DestinoNotificacionRepository.js';
import { NotificacionRepository } from './NotificacionRepository.js';

/**
 * Agrupa los repositorios que participan en una transacción.
 */
export interface UnitOfWork {

    /**
     * Ejecuta operaciones de persistencia dentro
     * de una única transacción.
     *
     * Si todas las operaciones finalizan correctamente,
     * confirma los cambios mediante COMMIT.
     *
     * Si alguna operación falla, revierte los cambios
     * mediante ROLLBACK.
     */
    ejecutar<T>(
        operacion: (repositorios: {
            envios: EnvioRepository;
            eventos: EventoEnvioRepository;
            destinos: DestinoNotificacionRepository;
            notificaciones: NotificacionRepository;
        }) => Promise<T>
    ): Promise<T>;
}
