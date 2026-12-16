-- ============================================================
-- TRACKING-NOTIFIER
-- Esquema SQL basado en el modelo entidad-relación actualizado
-- Motor: PostgreSQL
-- ============================================================

-- 1. CLIENTES
CREATE TABLE clientes (
    id_cliente UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(150) NOT NULL,
    tipo_documento VARCHAR(20) NOT NULL,
    numero_documento VARCHAR(30) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    creado_por VARCHAR(100),
    fecha_actualizacion TIMESTAMPTZ,
    actualizado_por VARCHAR(100),

    -- La combinación tipo y número de documento identifica al cliente.
    CONSTRAINT uk_cliente_documento
        UNIQUE (tipo_documento, numero_documento)
);


-- 2. ENVIOS
CREATE TABLE envios (
    id_envio UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_cliente UUID NOT NULL,
    numero_guia VARCHAR(50) NOT NULL,
    estado_actual VARCHAR(30) NOT NULL,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    creado_por VARCHAR(100),
    fecha_actualizacion TIMESTAMPTZ,
    actualizado_por VARCHAR(100),

    -- Una guía no se puede repetir dentro del mismo cliente.
    CONSTRAINT uk_envio_numero_guia
    UNIQUE (numero_guia),

    CONSTRAINT fk_envio_cliente
        FOREIGN KEY (id_cliente)
        REFERENCES clientes (id_cliente),

    CONSTRAINT ck_envio_estado
        CHECK (estado_actual IN (
            'CREADA',
    'EN_RUTA',
    'ENTREGADA',
    'DEVUELTA'
        ))
);


-- 3. DESTINOS_NOTIFICACION
CREATE TABLE destinos_notificacion (
    id_destino UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_cliente UUID NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    url TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    creado_por VARCHAR(100),
    fecha_actualizacion TIMESTAMPTZ,
    actualizado_por VARCHAR(100),

    CONSTRAINT fk_destino_cliente
        FOREIGN KEY (id_cliente)
        REFERENCES clientes (id_cliente)
);


-- 4. EVENTOS_ENVIO
CREATE TABLE eventos_envio (
    id_evento UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_envio UUID NOT NULL,
    event_id UUID NOT NULL,
    estado VARCHAR(30) NOT NULL,
    fecha_evento TIMESTAMPTZ NOT NULL,
    observacion VARCHAR(500),
    fecha_recepcion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    creado_por VARCHAR(100),

    -- Evita registrar dos veces el mismo evento recibido.
    CONSTRAINT uk_evento_event_id
        UNIQUE (event_id),

    CONSTRAINT fk_evento_envio
        FOREIGN KEY (id_envio)
        REFERENCES envios (id_envio),

    CONSTRAINT ck_evento_estado
        CHECK (estado IN (
              'CREADA',
    'EN_RUTA',
    'ENTREGADA',
    'DEVUELTA'
        ))
);


-- 5. NOTIFICACIONES
CREATE TABLE notificaciones (
    id_notificacion UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_evento UUID NOT NULL,
    id_destino UUID NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
    intentos INTEGER NOT NULL DEFAULT 0,
    proximo_intento TIMESTAMPTZ,
    ultimo_error TEXT,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ,
    fecha_envio TIMESTAMPTZ,

    -- Un evento no debe notificarse dos veces al mismo destino.
    CONSTRAINT uk_notificacion_evento_destino
        UNIQUE (id_evento, id_destino),

    CONSTRAINT fk_notificacion_evento
        FOREIGN KEY (id_evento)
        REFERENCES eventos_envio (id_evento),

    CONSTRAINT fk_notificacion_destino
        FOREIGN KEY (id_destino)
        REFERENCES destinos_notificacion (id_destino),

    CONSTRAINT ck_notificacion_estado
        CHECK (estado IN (
            'PENDIENTE',
            'PROCESANDO',
            'ENVIADA',
            'FALLIDA'
        )),

    CONSTRAINT ck_notificacion_intentos
        CHECK (intentos BETWEEN 0 AND 5)
);


-- ============================================================
-- INDICES PRINCIPALES
-- ============================================================

-- Facilita consultar los envíos de un cliente.
CREATE INDEX idx_envios_id_cliente
    ON envios (id_cliente);

-- Facilita consultar el historial de eventos de un envío.
CREATE INDEX idx_eventos_envio_fecha
    ON eventos_envio (id_envio, fecha_evento);

-- Facilita localizar notificaciones pendientes para su procesamiento.
CREATE INDEX idx_notificaciones_estado_proximo_intento
    ON notificaciones (estado, proximo_intento);

-- Facilita consultar los destinos configurados por cliente.
CREATE INDEX idx_destinos_id_cliente
    ON destinos_notificacion (id_cliente);


-- ============================================================
-- NOTAS DE DISEÑO
-- ============================================================
-- 1. Este esquema corresponde al modelo sin id_cliente en
--    EVENTOS_ENVIO ni en NOTIFICACIONES.
--
-- 2. La relación de un evento con su cliente se obtiene mediante:
--    EVENTOS_ENVIO -> ENVIOS -> CLIENTES.
--
-- 3. La relación de una notificación con su cliente se obtiene
--    mediante su destino y/o el envío asociado al evento:
--    NOTIFICACIONES -> DESTINOS_NOTIFICACION -> CLIENTES.
--
-- 4. Para garantizar el aislamiento multi-tenant, cada consulta
--    debe validar que el envío o destino pertenezca al cliente
--    identificado a partir de X-Tenant-Id. Las FKs simples por sí
--    solas no garantizan ese aislamiento.
--
-- 5. UNIQUE(event_id) evita registrar dos veces el mismo evento.
--    UNIQUE(id_evento, id_destino) evita duplicar la notificación
--    del mismo evento al mismo destino.
--
-- 6. La regla que impide cambiar un envío desde ENTREGADA o
--    DEVUELTA debe implementarse en la lógica de negocio.
--
-- 7. El procesamiento asíncrono, el timeout de 5 segundos y los
--    reintentos con espera creciente se implementarán en
--    infraestructura, no mediante restricciones de estas tablas.
-- ============================================================
