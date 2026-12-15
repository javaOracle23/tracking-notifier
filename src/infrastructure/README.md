
# Infraestructura - Capa de infraestructura

Esta capa contiene los adaptadores que implementan la comunicación entre el microservicio y los sistemas externos.

Responsabilidades:

- Implementar los adaptadores de entrada para recibir solicitudes HTTP mediante Express.
- Implementar los adaptadores de salida para acceder a PostgreSQL.
- Implementar los adaptadores para enviar notificaciones mediante webhooks.
- Implementar los contratos definidos por los puertos de salida.
- Gestionar las conexiones con servicios externos.
- Configurar los mecanismos técnicos de comunicación y persistencia.

Ejemplos de adaptadores:

- ControladorEventos: recibe solicitudes HTTP.
- RepositorioEventosPostgres: almacena y consulta eventos.
- ClienteWebhookHttp: envía notificaciones a los clientes.

Regla arquitectónica:

Los adaptadores implementan los puertos definidos por la aplicación. Esta capa contiene los detalles tecnológicos y depende de las abstracciones de las capas internas.
