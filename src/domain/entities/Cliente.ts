
export class Cliente {

    constructor(
        public idCliente: string,
        public nombre: string,
        public tipoDocumento: string,
        public numeroDocumento: string,
        public activo: boolean,
        public fechaCreacion: Date,
        public creadoPor: string | null,
        public fechaActualizacion: Date | null,
        public actualizadoPor: string | null
    ) {}

}
