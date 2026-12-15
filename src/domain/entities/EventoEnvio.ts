
import { EstadoEnvio } from '../types/EstadoEnvio.js';

export class EventoEnvio {

    constructor(
        public idEvento: string,
        public idEnvio: string,
        public eventId: string,
        public estado: EstadoEnvio,
        public fechaEvento: Date,
        public observacion: string | null,
        public fechaRecepcion: Date,
        public creadoPor: string | null
    ) {}

}
