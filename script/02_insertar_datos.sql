INSERT INTO clientes (
    nombre,
    tipo_documento,
    numero_documento,
    creado_por
)
VALUES (
    'Cliente Prueba',
    'NIT',
    '900123456',
    'sistema'
)
RETURNING id_cliente;


INSERT INTO envios (
    id_cliente,
    numero_guia,
    estado_actual,
    creado_por
)
VALUES (
    '9c08fa47-8aed-47c8-890d-997096f1c017',
    'GUIA-001',
    'CREADA',
    'sistema'
)
RETURNING id_envio;