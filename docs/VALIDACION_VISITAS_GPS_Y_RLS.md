# Validación de visitas GPS y lectura por roles — 22/11/2026

## Visitas GPS
- Trabajo de prueba: `DEMO-PPP-001`.
- Vista de técnico: entrada y salida registradas con GPS y enlaces al mapa.
- Vista de supervisor: historial completo visible sin botones para registrar entrada o salida.
- Comprobación SQL: 1 visita, 1 completada, 0 abiertas; entrada y salida con coordenadas.
- Permisos SQL: RLS activa; `anon` no tiene `SELECT`; `authenticated` no tiene `INSERT` ni `UPDATE` directos.
- Advertencia: como los sitios aún no tienen coordenadas oficiales, estos registros acreditan la posición informada por el dispositivo, no una comprobación geográfica de presencia en el sitio.

## Prueba de RLS de solo lectura
Se utilizó una transacción `READ ONLY`, asignando temporalmente el rol PostgreSQL `authenticated` y una identidad técnica existente mediante el contexto JWT simulado. No se utilizaron contraseñas, no se modificaron registros y la transacción se revirtió.

| Identidad técnica simulada | Trabajos visibles | Fotografías dinámicas visibles | Visitas visibles | Cierres visibles |
|---|---:|---:|---:|---:|
| Perfil técnico activo sin vínculo en `tecnicos` | 0 | 0 | 0 | 0 |
| Perfil técnico activo vinculado a `tecnicos` | 5 | 6 | 1 | 2 |

**Resultado:** las políticas de lectura responden a la asignación en los escenarios comprobados. No puede concluirse todavía que se haya probado el aislamiento entre dos técnicos que tengan cada uno trabajos asignados: en este momento solo existe un usuario vinculado mediante `tecnicos.usuario_id`.

## Pendiente
- Prueba cruzada entre dos técnicos con diferentes trabajos asignados, sin compartir credenciales.
- Casos negativos de las RPC de revisión y visitas, con usuarios sin permisos.
- Revisión de privilegios `SECURITY DEFINER` y configuración de contraseñas filtradas.
- Integrar indicadores de visitas al reporte operativo y documentar requisitos no funcionales.
- Comprobar geocerca solo cuando se creen coordenadas oficiales de sitios, con consentimiento y protección de datos.
