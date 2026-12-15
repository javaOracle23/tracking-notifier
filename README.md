
# Tracking Notifier

Microservicio multi-tenant para gestionar eventos de seguimiento de envíos y enviar notificaciones mediante webhooks.

## Arquitectura del proyecto

El microservicio utiliza arquitectura hexagonal para separar las reglas de negocio de los detalles tecnológicos.

### Estructura de carpetas

- **domain/**: entidades y reglas de negocio. No depende de tecnologías externas.
- **application/**: casos de uso y puertos de entrada y salida.
- **infrastructure/**: adaptadores de entrada y salida. Integra Express, PostgreSQL y webhooks.

## Tecnologías utilizadas

- Node.js
- TypeScript
- Express
- PostgreSQL
- Vitest
