
# Dominio - Capa de dominio

Esta capa contiene el núcleo del negocio del microservicio de seguimiento de envíos.

Responsabilidades:

- Definir las entidades del negocio: Envio, EventoEnvio, Cliente y Notificacion.
- Establecer las reglas de negocio para los estados de los envíos.
- Validar las transiciones permitidas entre los estados de un envío.
- Garantizar la consistencia de las reglas del negocio.

Regla arquitectónica:

Esta capa es independiente de Express, PostgreSQL y otras tecnologías externas. No conoce los puertos ni los adaptadores de infraestructura.
