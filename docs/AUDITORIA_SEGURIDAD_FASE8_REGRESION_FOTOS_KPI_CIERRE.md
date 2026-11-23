# Fase 8 — regresión de carga, revisión, KPI y cierre con RLS reforzado

**Fecha:** 23/11/2026. **Proyecto:** Force Evidencias, PPP II.  
**Alcance:** Prueba de integración SQL/RPC con roles simulados en PostgreSQL. **No** prueba subida física de archivos al bucket Supabase Storage ni interacciones de navegador.

## Escenario y aislamiento

Se creó dentro de una transacción un trabajo `QA-FOTOS-REVERSIBLE` con checklist publicado que exige tres fotografías. Se utilizaron identidades existentes de técnico activo y supervisor activo; cada operación se ejecutó temporalmente bajo su propio rol `authenticated`, con `request.jwt.claim.sub` simulado. Los metadatos de tres fotografías apuntaron a rutas ficticias de QA; **no se cargaron imágenes a Storage**.

## Secuencia y resultados

| Paso | Actor | Acción ejecutada | Resultado |
| --- | --- | --- | --- |
| 1 | Preparación SQL | Crear trabajo descartable con checklist publicado | Correcto en transacción |
| 2 | Técnico | Insertar metadatos de 3 fotografías con RLS activa | 3 inserciones aceptadas |
| 3 | Técnico | Enviar el trabajo mediante `ft_enviar_trabajo_revision` | Enviado correctamente |
| 4 | Supervisor | Leer `ft_kpi_primer_ciclo` | Primer envío: 1/1 requisitos cubiertos |
| 5 | Supervisor | Aprobar 3 fotos mediante `ft_revisar_foto_dinamica` | 3/3 aprobadas; revisión completa |
| 6 | Supervisor | Comprobar KPI de primera revisión | 3 revisadas / 3 aprobadas, fecha registrada |
| 7 | Supervisor | Finalizar mediante `ft_finalizar_trabajo` | Cierre y estado sincronizados |
| 8 | PostgreSQL | `ROLLBACK` | Sin registros permanentes de QA |

**Importante sobre el intento anterior:** una primera comprobación leyó la tabla `ft_kpi_primer_ciclo` desde el contexto de técnico y obtuvo cero filas; su RLS permite lectura únicamente al supervisor. No era una falla de captura del disparador. Al verificar desde el supervisor, quedó confirmada la captura.

## Límites de interpretación

El resultado confirma que la combinación de RLS, inserción de metadatos, RPC de envío, revisión, KPI y cierre funciona para el caso probado. No confirma que se haya cargado un archivo JPEG a Storage, ni que la interfaz permita todas esas acciones bajo cualquier conexión o dispositivo. Las pruebas previas DEMO-0002 y DEMO-PPP-001 siguen siendo la evidencia del flujo manual real.

Las medidas de mejora del Word solo pueden afirmarse con observaciones de pretest y postest verificables; este escenario transitorio de QA **no** constituye evidencia de mejora empresarial.

## Pendientes

- Revisar el acceso a Storage, manejo de archivos huérfanos y posibles casos de concurrencia.
- Completar revisión de las RPC `SECURITY DEFINER` sin romper las funciones usadas por técnico/supervisor.
- Realizar prueba de regresión del navegador tras la seguridad reforzada, por ejemplo con una foto en trabajo descartable.
- Conservar el PR #1 como borrador hasta aprobación de cambios y documentación.
