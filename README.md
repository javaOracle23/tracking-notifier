# Tracking Notifier

Microservicio de seguimiento de envíos y notificaciones mediante webhooks, desarrollado con Node.js, TypeScript y PostgreSQL, bajo los principios de arquitectura hexagonal.

## 1. Descripción del proyecto

Tracking Notifier es un microservicio multi-tenant que permite registrar eventos asociados al seguimiento de envíos, consultar su historial y notificar los cambios de estado a los sistemas externos de cada cliente mediante webhooks.

Cada cliente se identifica mediante el encabezado HTTP `X-Tenant-Id`.

El sistema está compuesto por tres servicios:

- **tracking-notifier:** API principal encargada de gestionar los eventos, consultar información y coordinar las notificaciones.
- **webhook-test:** servicio independiente que simula el sistema receptor de las notificaciones.
- **PostgreSQL:** base de datos para almacenar clientes, envíos, eventos, destinos de notificación y notificaciones.

## 2. Tecnologías utilizadas

- Node.js 22.
- TypeScript.
- Express.
- PostgreSQL 17.
- Docker y Docker Compose.
- HTTP Fetch API.
- Git.

## 3. Arquitectura

Se implementa arquitectura hexagonal, separando las responsabilidades del dominio, los casos de uso y los adaptadores de infraestructura.

### Componentes principales

| Componente | Responsabilidad |
|---|---|
| Domain | Entidades y reglas de negocio. |
| Application | Casos de uso, puertos y coordinación del procesamiento. |
| Infrastructure | Adaptadores de entrada, persistencia y comunicación HTTP. |

### Servicios y puertos

| Servicio | Puerto |
|---|---:|
| tracking-notifier | 3000 |
| webhook-test | 4000 |
| PostgreSQL | 5432 |

Los servicios se despliegan en contenedores independientes y se comunican mediante una red Docker compartida.

## 4. Funcionalidades implementadas

- Registro de eventos de seguimiento de envíos.
- Identificación del cliente mediante `X-Tenant-Id`.
- Validación de eventos duplicados mediante `eventId`.
- Consulta del historial de eventos de un envío.
- Configuración de destinos webhook por cliente.
- Generación y persistencia de notificaciones.
- Procesamiento asíncrono mediante un worker independiente del flujo de registro del evento.
- Envío de notificaciones mediante solicitudes HTTP POST.
- Captura de respuestas HTTP del servicio receptor.
- Tiempo máximo de espera de 5 segundos por solicitud.
- Hasta cinco intentos de envío con tiempos de espera crecientes.
- Clasificación de notificaciones según su resultado: `PENDIENTE`, `PROCESANDO`, `ENVIADA` o `FALLIDA`.

## 5. Requisitos previos

Para ejecutar el proyecto se requiere:

- Docker Desktop.
- Docker Compose.
- Git.
- Postman (para las pruebas de API).

## 6. Configuración del entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=seguimiento_envios_db
DB_USER=postgres
DB_PASSWORD=admin
```

Estas variables se utilizan para la ejecución local.

Al ejecutar mediante Docker Compose, la conexión a PostgreSQL utiliza el nombre del servicio `postgres` como host.

**Nota:** El archivo `.env` contiene credenciales y no debe incluirse en el repositorio.

## 7. Ejecución con Docker

Desde la carpeta raíz del proyecto:

### Validar configuración

```bash
docker compose config
```

### Construir las imágenes

```bash
docker compose build
```

### Descargar la imagen de PostgreSQL

```bash
docker compose pull postgres
```

### Crear e iniciar los contenedores

```bash
docker compose up -d
```

### Verificar los contenedores

```bash
docker compose ps
```

### Consultar los logs

```bash
docker compose logs -f
```

Para consultar los registros individualmente:

```bash
docker compose logs -f tracking-notifier
docker compose logs -f webhook-test
docker compose logs -f postgres
```

### Detener los servicios

```bash
docker compose down
```

Para BD

cd C:\Users\Carlos\Desktop\documentacion\REPASO_PROYECTOS\PRUEBA_DOMINA\tracking-notifier
Detener contenedores
docker compose down
Iniciar los servicios
docker compose up --build -d
Verificar los contenedores
docker compose ps


Get-Content .\scripts\01_crear_tablas.sql | docker exec -i tracking-postgres psql -v ON_ERROR_STOP=1 -U postgres -d seguimiento_envios_db

Get-Content .\scripts\02_insertar_datos.sql | docker exec -i tracking-postgres psql -v ON_ERROR_STOP=1 -U postgres -d seguimiento_envios_db

Verificar las tablas
docker exec -it tracking-postgres psql -U postgres -d seguimiento_envios_db
Listar las tablas
\dt

El volumen persistente de PostgreSQL permite conservar los datos al detener y eliminar los contenedores.

## 8. Pruebas de funcionamiento

Las pruebas de integración se pueden realizar utilizando Postman.
o con el comando
npm test

### Registro de un evento

**Método:** POST

**URL:**

```text
http://localhost:3000/api/eventos
```

**Encabezados:**

```text
Content-Type: application/json
X-Tenant-Id: UUID_DEL_CLIENTE
```

**Cuerpo de ejemplo:**

```json
{
  "numeroGuia": "GUIA-001",
  "eventId": "e1234567-1234-4234-8234-123456789050",
  "estado": "EN_RUTA",
  "fechaEvento": "2026-12-16T10:00:00.000Z",
  "observacion": "Paquete en tránsito"
}
```

Se debe utilizar un cliente y una guía previamente registrados, y un `eventId` nuevo para cada evento de prueba.

### Verificación de la notificación

Una vez registrado el evento:

1. El sistema almacena el evento y genera la notificación.
2. El worker reclama las notificaciones pendientes.
3. El worker consulta el destino webhook del cliente.
4. Se envía una solicitud HTTP POST al servicio receptor.
5. El servicio receptor registra el contenido recibido y devuelve su respuesta HTTP.
6. El worker actualiza el estado de la notificación.

La dirección del receptor dentro de Docker es:

```text
http://webhook-test:4000/webhook
```

### Prueba de reintentos

Se puede detener temporalmente el servicio receptor para simular un error de conexión.

El worker debe registrar los intentos fallidos y programar nuevos intentos.

Después de alcanzar el máximo de cinco intentos, la notificación debe quedar en estado `FALLIDA`.

## 9. Modelo de datos

El modelo relacional está compuesto por las siguientes tablas:

| Tabla | Descripción |
|---|---|
| clientes | Información de los clientes o tenants. |
| envios | Información de los envíos registrados. |
| eventos_envio | Historial de eventos de cada envío. |
| destinos_notificacion | Direcciones webhook configuradas por cliente. |
| notificaciones | Estado y seguimiento de los envíos de notificaciones. |

Se utilizan identificadores UUID y restricciones de integridad para mantener las relaciones entre las entidades.

La restricción única sobre `event_id` permite evitar el registro duplicado de eventos. Asimismo, la combinación de evento y destino evita generar notificaciones duplicadas para la misma relación.

## 10. Decisiones técnicas tomadas

### Arquitectura hexagonal

Se seleccionó arquitectura hexagonal para desacoplar las reglas de negocio de los mecanismos de persistencia y comunicación externa.

Esto permite sustituir adaptadores sin modificar los casos de uso.

### Procesamiento asíncrono

Se implementó un worker independiente del flujo de registro de eventos para que la API pueda registrar el evento sin esperar la respuesta del webhook.

El worker realiza el envío y gestiona los reintentos.

### Estrategia de reintentos

Se definió un máximo de cinco intentos, con tiempos de espera crecientes:

- Primer reintento: 1 segundo.
- Segundo reintento: 2 segundos.
- Tercer reintento: 4 segundos.
- Cuarto reintento: 8 segundos.

Se estableció un timeout de 5 segundos para cada solicitud HTTP.

### Multi-tenancy

Se utiliza el encabezado `X-Tenant-Id` para identificar al cliente y asociar los envíos, eventos y destinos de notificación correspondientes.

### Docker Compose

Se seleccionó Docker Compose para ejecutar los tres servicios de forma independiente, compartir una red interna y facilitar la configuración del entorno.

## 11. Supuestos y consideraciones

- Cada cliente cuenta con un identificador UUID.
- Cada envío está asociado a un cliente.
- Cada cliente puede configurar uno o varios destinos de notificación.
- Los eventos deben contar con un identificador único `eventId`.
- Los destinos webhook deben estar activos para recibir notificaciones.
- El servicio receptor debe responder mediante HTTP.
- Se considera exitoso el envío cuando el receptor devuelve una respuesta HTTP exitosa.
- Los errores de conexión y las respuestas HTTP no exitosas generan nuevos intentos.
- Las credenciales y configuraciones del entorno se administran mediante variables de entorno.

## 12. Mejoras propuestas con más tiempo

- Implementar recuperación automática de notificaciones que queden en estado `PROCESANDO` por interrupciones inesperadas del worker.
- Incorporar una cola de mensajería como RabbitMQ o Amazon SQS para desacoplar y escalar el procesamiento.
- Implementar autenticación y firma HMAC de los webhooks para garantizar la integridad de los mensajes.
- Incorporar métricas, trazabilidad y monitoreo de los envíos.
- Implementar pruebas unitarias y de integración automatizadas.
- Incorporar migraciones versionadas de base de datos.
- Implementar control de concurrencia configurable para el procesamiento de notificaciones.
- Fortalecer los mecanismos de seguridad y validación de los tenants.

## 13. Herramientas de inteligencia artificial utilizadas

Se utilizó ChatGPT como herramienta de apoyo durante el desarrollo para:

- Analizar y estructurar la solución técnica.
- Revisar decisiones de arquitectura hexagonal.
- Apoyar la implementación de entidades, repositorios y casos de uso.
- Revisar la lógica de procesamiento de notificaciones y reintentos.
- Resolver dudas sobre TypeScript, Node.js y PostgreSQL.
- Apoyar la configuración de Docker y Docker Compose.
- Revisar documentación y mensajes de Git.

Las decisiones técnicas, la integración de los componentes y las pruebas de funcionamiento fueron realizadas y verificadas durante el desarrollo del proyecto.
