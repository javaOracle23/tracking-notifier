
# Aplicación - Capa de aplicación

Esta capa coordina las operaciones del negocio mediante los casos de uso del microservicio de seguimiento de envíos.

Responsabilidades:

- Implementar los casos de uso del sistema.
- Definir los puertos de entrada que permiten invocar las operaciones de negocio.
- Definir los puertos de salida que establecen los contratos para acceder a servicios externos.
- Coordinar el registro de eventos de seguimiento.
- Gestionar la consulta del historial de envíos.
- Coordinar la configuración de webhooks.
- Gestionar la idempotencia de los eventos.
- Coordinar el procesamiento de las notificaciones.

Ejemplos de casos de uso:

- RegistrarEventoEnvio.
- ConsultarHistorialEnvio.
- ConfigurarWebhook.
- ProcesarNotificacion.

Regla arquitectónica:

Esta capa depende del dominio, pero no debe depender directamente de Express, PostgreSQL ni de otras tecnologías externas.
