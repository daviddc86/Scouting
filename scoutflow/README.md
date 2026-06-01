# ScoutFlow ⚽

> Plataforma SaaS de scouting y seguimiento de jugadores para fútbol amateur y categorías inferiores.

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js 20 + Fastify + TypeScript (ESM) |
| Base de datos | MongoDB Atlas |
| LLM | Anthropic Claude (informes) + Google Gemini (OCR docs) |
| Storage | AWS S3 (documentos) + CloudFront |
| Auth | JWT + refresh tokens |

## Estructura del monorepo

```
scoutflow/
├── apps/
│   ├── web/          # PWA React 19 — interfaz del ojeador
│   └── api/          # API REST Fastify — lógica de negocio
├── packages/
│   ├── shared-types/ # Interfaces TypeScript compartidas
│   └── zod-schemas/  # Schemas de validación runtime
├── infra/
│   └── docker/       # Docker Compose para desarrollo local
└── docs/             # ADRs, spec OpenAPI, plantillas legales
```

## Estados de perfil de jugador

```
DRAFT → BASIC_REPORT → CONSENT_PENDING → AUTHORIZED
```

- **DRAFT**: notas privadas del ojeador, sin restricción legal
- **BASIC_REPORT**: informe futbolístico exportable, sin datos personales sensibles
- **CONSENT_PENDING**: solicitud de autorización enviada al club
- **AUTHORIZED**: acceso completo, informes con datos de entorno

## Setup local

### Requisitos
- Node.js 20+
- Docker + Docker Compose

### Instalar dependencias
```bash
npm install
```

### Variables de entorno
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

### Levantar servicios locales (MongoDB + MinIO)
```bash
docker-compose -f infra/docker/docker-compose.yml up -d
```

### Arrancar en modo desarrollo
```bash
npm run dev
```

La API corre en `http://localhost:3001` y el frontend en `http://localhost:5173`.

## Notas legales

Ver `docs/legal/` para plantillas de consentimiento RGPD y política de privacidad.
El ojeador/club es el **responsable del tratamiento**. ScoutFlow actúa como **encargado del tratamiento**.
