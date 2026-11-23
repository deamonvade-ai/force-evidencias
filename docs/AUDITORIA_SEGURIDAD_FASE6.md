# Fase 6 — Revisión final de accesos y regresiones

**Fecha:** 23/11/2026 (Perú). **Estado:** controles negativos ejecutados y refuerzo RLS propuesto; aún no aplicado a la base real.

## Pruebas ejecutadas sin persistir modificaciones

Se utilizó una transacción PostgreSQL con rol `authenticated`, identificador JWT temporal de un perfil técnico activo **sin vinculación a un registro de técnico** y un trabajo existente de demostración. Se verificaron los resultados de las siguientes **9 operaciones**:

| Caso | Operación intentada | Resultado |
| --- | --- | --- |
| SEG-01 | Leer trabajos no asignados | 0 filas, denegación correcta |
| SEG-02 | Leer fotografías dinámicas | 0 filas, denegación correcta |
| SEG-03 | Leer visitas GPS | 0 filas, denegación correcta |
| SEG-04 | Enviar trabajo ajeno a revisión | Rechazado: «Trabajo no autorizado» |
| SEG-05 | Registrar entrada en trabajo ajeno | Rechazado: trabajo no autorizado/asignado |
| SEG-06 | Registrar salida en trabajo ajeno | Rechazado: no existe visita abierta propia |
| SEG-07 | Finalizar trabajo como técnico | Rechazado: solo supervisor activo |
| SEG-08 | Crear trabajo como técnico | Rechazado: solo supervisor activo |
| SEG-09 | Asignar versión publicada como técnico | Rechazado: acceso denegado |

La transacción finalizó en `ROLLBACK`. No se crearon trabajos, fotografías ni visitas. Estas son pruebas de una identidad sin asignación: **no equivalen a comprobar aislamiento cruzado entre dos técnicos con trabajos propios diferentes**.

## Hallazgo preventivo de políticas

En las políticas de lectura `trabajos` y `ft_visitas_trabajo` no se exige de forma consistente que el técnico y perfil estén activos en el momento de cada lectura. La política de inserción fotográfica tampoco comprueba explícitamente `tecnicos.activo`.

Se preparó el archivo `database/patches/2026-11-23_fase6_rls_tecnicos_activos.sql` con nueve políticas restrictivas como **propuesta**, sin ejecutarlas aún en Supabase. Deben validarse primero sus dependencias, el comportamiento para roles activo/inactivo y el flujo POWER ON clásico; no aplicar ciegamente ni presentar estas mejoras como activas.

## Pendientes antes de fusionar

1. Probar en entorno aislado técnicos activos e inactivos con trabajos asignados y no asignados.
2. Comprobar que las nueve políticas propuestas no causan referencias recursivas o bloqueos de acceso legítimo.
3. Revisar y ajustar el SQL antes de migrar; probar regresión de fotos, visitas, cierre y reportes.
4. Revisar los avisos de Supabase por RPC `SECURITY DEFINER` y protección de contraseñas filtradas (función que requiere plan Pro).
5. Verificar el último commit de limpieza visual en CI y en el navegador.

**Límite:** ninguna prueba aislada equivale a auditoría de penetración ni certificación integral de seguridad.
