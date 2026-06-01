# ADR-001: Servicios Mock para Desarrollo Local

**Estado:** Aceptado  
**Fecha:** 2025

## Contexto

El proyecto necesita funcionar en modo desarrollo sin conexión a servicios externos de pago (LLM, S3, MongoDB Atlas).

## Decisión

- La variable de entorno `USE_MOCK_SERVICES=true` activa implementaciones mock en memoria para todos los servicios externos.
- Los mocks usan los mismos tipos TypeScript e interfaces Zod que los servicios reales.
- El fallback automático a mock se activa también si las API keys no están configuradas.

## Consecuencias

- **Positivo:** Cualquier desarrollador puede arrancar el proyecto sin credenciales.
- **Positivo:** Los tests no consumen créditos de LLM.
- **Negativo:** Los mocks deben mantenerse sincronizados con los contratos de los servicios reales.
- **Decisión futura:** Cuando se integre MongoDB real, el mock de players pasará de `Map` en memoria a `mongodb-memory-server`.
