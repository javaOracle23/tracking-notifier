
import { EstadoEnvio } from '../types/EstadoEnvio.js';

export class Envio {

    constructor(
        public idEnvio: string,
        public idCliente: string,
        public numeroGuia: string,
        public estadoActual: EstadoEnvio,
        public fechaCreacion: Date,
        public creadoPor: string | null,
        public fechaActualizacion: Date | null,
        public actualizadoPor: string | null
    ) {}

}
