# ScoutFlow ⚽

> Plataforma de scouting y seguimiento de jugadores para fútbol amateur y categorías inferiores.

**Estado: MVP en desarrollo (v0.1).** El frontend y la API funcionan de extremo a extremo con datos en memoria y servicios simulados. La persistencia, la autenticación real y el OCR son objetivos del roadmap, no funcionalidades actuales.

## Estado actual

| Área | Hoy | Objetivo |
|------|-----|----------|
| Frontend | React 19 + Vite + TypeScript + Tailwind: dashboard, listado, alta y ficha de jugador | PWA con modo offline para uso en campo |
| API | Fastify + TypeScript con rutas de jugadores, observaciones, partidos, estados y informes | Persistencia real y despliegue |
| Datos | **En memoria** con datos de ejemplo (`players.mock.ts`) | MongoDB Atlas (Mongoose ya está en las dependencias, aún sin usar) |
| Autenticación | **Login de demostración** con token fijo | JWT con refresh tokens y multitenancy |
| Informes con IA | Claude vía SDK de Anthropic si hay `ANTHROPIC_API_KEY`; si no, informe simulado | Plantillas por idioma y exportación a PDF |
| OCR de fichas | No implementado | Extracción de datos desde fotos de licencias con Gemini |
| Archivos | No implementado (MinIO solo en Docker Compose) | AWS S3 + CloudFront |
| Tests | Ninguno todavía | Unitarios en la API y E2E con Cypress |
| Seguridad | Helmet y CORS configurados | Validación completa con Zod, rate limiting y auditoría de accesos |

## Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS
- **Backend:** Node.js 20, Fastify, TypeScript (ESM)
- **Compartido:** tipos TypeScript y esquemas Zod en `packages/`
- **Servicios locales:** MongoDB y MinIO con Docker Compose (preparados, aún no conectados a la API)
- **IA:** SDK de Anthropic para informes

## Desarrollo Alternativo

- **Frontend:** Cliente Angular alternativo: github.com/daviddc86/scouting-web

## Estructura del monorepo

```
scoutflow/
├── apps/
│   ├── web/          # React 19 — interfaz del ojeador
│   └── api/          # API REST Fastify
├── packages/
│   ├── shared-types/ # Interfaces TypeScript compartidas
│   └── zod-schemas/  # Schemas de validación en runtime
├── infra/docker/     # MongoDB, MinIO y Mongo Express para desarrollo
└── docs/             # ADRs y plantillas legales
```

## Endpoints disponibles (`/api/v1`)

- `POST /auth/login`, `GET /auth/me` (demo)
- `GET/POST /players`, `GET/DELETE /players/:id`
- `PATCH /players/:id/observations`, `POST /players/:id/matches`, `PATCH /players/:id/status`
- `POST /reports/generate`, `GET /reports/templates`

## Estados del perfil del jugador

```
DRAFT → BASIC_REPORT → CONSENT_PENDING → AUTHORIZED
```

- **DRAFT:** notas privadas del ojeador, sin restricción legal
- **BASIC_REPORT:** informe futbolístico exportable, sin datos personales sensibles
- **CONSENT_PENDING:** solicitud de autorización enviada al club
- **AUTHORIZED:** acceso completo, informes con datos de entorno

## Puesta en marcha

Requisitos: Node.js 20+.

```bash
npm install
npm run dev
```

No hace falta configurar variables de entorno para arrancar. Las opcionales son `PORT`, `HOST`, `VITE_API_URL`, `ANTHROPIC_API_KEY` y `USE_MOCK_SERVICES`.

La API corre en `http://localhost:3001` y el frontend en `http://localhost:5173`.

Para probar con la sesión de demostración, usa las credenciales indicadas en `apps/api/src/modules/auth/auth.routes.ts`. **Son solo para desarrollo local y no deben usarse en ningún despliegue.**

Sin `ANTHROPIC_API_KEY`, los informes se generan en modo simulado (ver `docs/adr/ADR-001-mock-services.md`). Para usar el modelo real, configura la clave y establece `USE_MOCK_SERVICES=false`.

Opcional: `docker-compose -f infra/docker/docker-compose.yml up -d` levanta MongoDB y MinIO, que la API todavía no consume.

## Roadmap

1. Persistencia en MongoDB sustituyendo el almacén en memoria
2. Autenticación real con JWT y refresh tokens
3. Tests de la API y E2E del flujo de alta de jugador
4. Subida de documentos a S3 y OCR de licencias
5. Informes multiidioma con exportación a PDF
6. Despliegue con demo pública

## Notas legales

Ver `docs/legal/` para la plantilla de consentimiento RGPD. El ojeador o club es el **responsable del tratamiento** y ScoutFlow actúa como **encargado del tratamiento**. La política de privacidad completa está pendiente.