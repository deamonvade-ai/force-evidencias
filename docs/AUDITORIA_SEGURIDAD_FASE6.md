# Fase 6 — Revisión final de accesos y regresiones

**Fecha:** 23/11/2026 (Perú). **Estado:** controles negativos ejecutados, prueba transaccional de regresión superada y refuerzo RLS aplicado a Supabase.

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

Se preparó y aplicó el archivo `database/patches/2026-11-23_fase6_rls_tecnicos_activos.sql` con **nueve políticas restrictivas**. Antes de aplicar, se ejecutó la migración en una transacción con `ROLLBACK` y se comprobaron accesos con técnico activo, supervisor activo, vínculo técnico desactivado y perfil técnico desactivado. Todos los escenarios de lectura seleccionados dieron el resultado esperado. Tras aplicar, se verificó que existieran nueve políticas nuevas y se confirmó acceso de lectura de supervisor y técnico asignado: **5 trabajos, 6 fotos dinámicas y 1 visita GPS**. No se alteraron los registros operativos.

**Límite de la prueba:** falta ensayo de regresión de escritura en navegador (carga de evidencia, revisión y visita) para descartar efectos sobre funciones operativas, especialmente POWER ON clásico.

## Pendientes antes de fusionar

1. Probar en entorno aislado técnicos activos e inactivos con trabajos asignados y no asignados.
2. Confirmado: nueve políticas activas y lecturas de técnico/supervisor verificadas tras migración.
3. Pendiente: ejecutar regresión de escritura sin tocar trabajos cerrados (carga de prueba y visitas en trabajo descartable).
4. Revisar los avisos de Supabase por RPC `SECURITY DEFINER` y protección de contraseñas filtradas (función que requiere plan Pro).
5. Verificar el último commit de limpieza visual en CI y en el navegador.

**Límite:** ninguna prueba aislada equivale a auditoría de penetración ni certificación integral de seguridad.
