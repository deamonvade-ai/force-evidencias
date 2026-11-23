# Auditoría de seguridad — pruebas negativas, fase 4

**Fecha:** 22 de noviembre de 2026 (hora Perú).  
**Entorno:** Supabase de pruebas del proyecto, consulta vía PostgreSQL.  
**Modo:** transacciones de solo lectura para evitar cambios operativos.

## Pruebas negativas de funciones RPC

| Caso | Resultado observado | Estado |
|---|---|---|
| Técnico intenta crear trabajo | `Solo supervisores activos pueden crear trabajos` | Aprobado: denegado por rol |
| Técnico intenta finalizar trabajo | `Solo un supervisor activo puede finalizar trabajos` | Aprobado: denegado por rol |
| Supervisor intenta registrar entrada GPS | `Solo un técnico activo puede registrar la visita` | Aprobado: denegado por rol |
| Técnico no asignado intenta registrar entrada GPS | `cannot execute SELECT FOR UPDATE in a read-only transaction` | **No concluyente:** bloqueo de filas antes de verificar vinculación |
| Técnico no asignado intenta enviar trabajo a revisión | `cannot execute SELECT FOR UPDATE in a read-only transaction` | **No concluyente:** bloqueo de filas antes de verificar vinculación |

Las tres primeras funciones comprobaron el rol antes de intentar escribir. Las dos últimas se detuvieron por el modo de solo lectura, por lo cual **no demuestran** una autorización o denegación por vínculo al trabajo. Se requiere entorno aislado para probarlas sin modificar evidencias.

## Control posterior de integridad

Se consultaron los totales después de las pruebas:

- Trabajos: **5** (de ellos 2 finalizados).
- Evidencias fotográficas dinámicas: **6**.
- Visitas GPS: **1**.
- Cierres: **2**.

Los totales corresponden a la línea base previa. No se modificaron registros.

## Hallazgos y pendientes

- Las pruebas de rol básicas fueron satisfactorias, pero falta la prueba de dos técnicos con distintas asignaciones.
- En la inspección de permisos hay funciones de disparador `SECURITY INVOKER` que siguen heredando permisos de ejecución para `anon`; conviene revisar las dependencias y revocar permisos de ejecución directa si no son necesarias.
- Las funciones `SECURITY DEFINER` expuestas a `authenticated` continúan necesitando controles de autorización internos y pruebas negativas.
- Está desactivada la protección de contraseñas filtradas en Supabase Auth.
- El alcance de este informe no equivale a una auditoría externa de penetración.

**Recomendación:** no fusionar el PR #1 hasta validar regresiones y revisar acceso entre dos técnicos diferentes.
