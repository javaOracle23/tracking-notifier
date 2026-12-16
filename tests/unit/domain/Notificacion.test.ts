
import { describe, it, expect } from 'vitest';
import { Notificacion } from '../../../src/domain/entities/Notificacion.js';
import { EstadoNotificacion } from '../../../src/domain/types/EstadoNotificacion.js';

describe('Notificacion', () => {

    it('debe crear una notificación con sus propiedades correctamente', () => {

        const fechaCreacion = new Date('2026-12-16T10:00:00Z');

        const notificacion = new Notificacion(
            'notificacion-001',
            'evento-001',
            'destino-001',
            'PENDIENTE',
            0,
            null,
            null,
            fechaCreacion,
            null,
            null
        );

        expect(notificacion.idNotificacion).toBe('notificacion-001');
        expect(notificacion.idEvento).toBe('evento-001');
        expect(notificacion.idDestino).toBe('destino-001');
        expect(notificacion.estado).toBe('PENDIENTE');
        expect(notificacion.intentos).toBe(0);
        expect(notificacion.proximoIntento).toBeNull();
        expect(notificacion.ultimoError).toBeNull();
        expect(notificacion.fechaCreacion).toEqual(fechaCreacion);
        expect(notificacion.fechaActualizacion).toBeNull();
        expect(notificacion.fechaEnvio).toBeNull();

    });

});
