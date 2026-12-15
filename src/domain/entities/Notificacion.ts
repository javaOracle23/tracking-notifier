
import { EstadoNotificacion } from '../types/EstadoNotificacion.js';

export class Notificacion {

    constructor(
        public idNotificacion: string,
        public idEvento: string,
        public idDestino: string,
        public estado: EstadoNotificacion,
        public intentos: number,
        public proximoIntento: Date | null,
        public ultimoError: string | null,
        public fechaCreacion: Date,
        public fechaActualizacion: Date | null,
        public fechaEnvio: Date | null
    ) {}

}
