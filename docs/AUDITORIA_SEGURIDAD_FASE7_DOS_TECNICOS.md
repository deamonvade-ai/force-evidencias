# Fase 7 — aislamiento entre técnicos y escritura autorizada

**Fecha:** 23/11/2026. **Proyecto:** Force Evidencias PPP II.  
**Modalidad:** pruebas de integración sobre PostgreSQL/RPC reales, usando transacciones con `ROLLBACK`. No son pruebas E2E de interfaz ni tests del proveedor de Auth.

## Escenario de dos técnicos

Se utilizaron dos perfiles técnicos activos existentes. Uno estaba vinculado a sus trabajos habituales; el otro recibió **temporalmente** una fila de técnico asignable y un trabajo QA distinto, exclusivamente dentro de una transacción. Las credenciales no fueron necesarias; se simuló el contexto de sesión JWT en PostgreSQL como `authenticated`.

| Prueba | Resultado |
|---|---|
| El técnico A consulta sus trabajos y no el temporal de B | Aprobado |
| El técnico B consulta su trabajo y no trabajos de A | Aprobado |
| B no consulta fotografías de A | Aprobado |
| B no consulta visitas GPS de A | Aprobado |
| A y B intentan enviar el trabajo ajeno a revisión | Ambos rechazados por autorización |
| A y B intentan registrar GPS en el trabajo ajeno | Ambos rechazados por asignación |
| No persisten trabajos ni asignaciones temporales | `ROLLBACK` ejecutado |

## Prueba positiva de escritura

Se creó un trabajo QA temporal asignado a un técnico activo y con un sitio compatible. Usando su contexto `authenticated`, se llamó a las RPC `ft_registrar_checkin` y `ft_registrar_checkout` sobre **su propio trabajo**. Ambas operaciones produjeron una visita verificable con entrada/salida dentro de la transacción. Se ejecutó `ROLLBACK`, sin persistir los registros.

## Cobertura y cautelas

- Se verificaron lecturas RLS entre dos cuentas y rechazo de dos operaciones RPC cruzadas por ambos usuarios.
- Se verificó escritura positiva de entrada y salida GPS con técnico asignado.
- No se han probado por esta fase la escritura completa de fotografías en Storage, corrección, revisión ni cierre con dos técnicos, ni escenarios de usuarios desactivados vía sesión real.
- El perfil B fue vinculado a un registro técnico **temporal** durante la transacción; no equivale a que la empresa tenga dos técnicos asignables permanentemente.
- Estas pruebas de seguridad no forman parte automáticamente de los 26 casos de CPF de reglas JavaScript: para incluirlas en ese KPI, primero habría que integrarlas en una batería reproducible y con resultados archivados.

## Estado del sistema

Las nueve políticas restrictivas de fase 6 siguen activadas en Supabase. El Pull Request #1 permanece como borrador, sin cambiar `main`. El sistema todavía tiene advertencias de algunas funciones `SECURITY DEFINER` y protección de contraseñas filtradas no disponible en el plan actual.

**Conclusión:** el aislamiento de lectura entre dos técnicos y los rechazos cruzados de envío/GPS se comportaron como se esperaba; el GPS autorizado funcionó sobre un trabajo descartable. Aún no corresponde declarar una auditoría de seguridad completa.
