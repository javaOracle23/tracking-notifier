export class DestinoNotificacion {

    constructor(
        public idDestino: string,
        public idCliente: string,
        public nombre: string,
        public url: string,
        public activo: boolean,
        public fechaCreacion: Date,
        public creadoPor: string | null,
        public fechaActualizacion: Date | null,
        public actualizadoPor: string | null
    ) {}

}
