# Force Evidencias — resumen técnico para PPP II
**Estado:** versión de pruebas, rama `audit-fixes/2026-11-22-fase1` · **Fecha:** 22/11/2026 (hora de Perú)

## Propósito del proyecto
Sistema web para centralizar, asignar, registrar, revisar y conservar evidencias fotográficas del área de Operaciones de Force Telecom Perú S.A.C. El alcance funcional incluye roles técnico y supervisor, checklists publicados por versión, control de fotografías, revisiones y visitas GPS.

## Arquitectura
- **Frontend:** React 19 y Vite, con PWA.
- **Despliegue:** Cloudflare Pages en una rama de prueba; no fusionar con `main` sin validación.
- **Backend como servicio:** Supabase PostgreSQL, Auth, Storage y funciones RPC.
- **Seguridad:** RLS en las tablas públicas, buckets privados, comprobaciones de roles en RPC, funciones administrativas para supervisores y funciones de carga y visitas para técnicos autorizados.
- **Imágenes:** miniaturas JPEG en Storage; la foto original permanece en el dispositivo. El archivo original no se centraliza en el almacenamiento del piloto.

## Funciones disponibles
1. Autenticación y perfiles activos de técnico/supervisor.
2. Administración de áreas, zonas, sitios y tipos de proyecto.
3. Plantillas de checklist con borradores, fotos de referencia y versiones publicadas.
4. Creación, asignación y seguimiento de trabajos.
5. Carga de fotos con resolución mínima, compresión, fecha y GPS del dispositivo.
6. Envío a revisión, aprobación, observación, corrección, reenvío e historial.
7. Cierre definitivo y sincronización de estado y fecha en la tabla de trabajos.
8. Registro independiente de visitas mediante entrada y salida GPS (sin geocerca).
9. Reportes operativos con filtros y exportación CSV, con conteos de evidencias y visitas. No incluye coordenadas en el CSV.

## Modelo lógico (tablas de interés)
- `perfiles` y `tecnicos`: identificación y vinculación de roles.
- `ft_areas`, `ft_zonas`, `ft_sitios`: jerarquía geográfica operativa.
- `tipos_proyecto` y `trabajos`: asignación de tareas.
- `ft_checklist_borradores`, `ft_checklist_versiones`: publicación versionada.
- `ft_evidencias_fotos`, `ft_envios_revision`, `ft_fotos_historial`, `ft_cierres_trabajo`: flujo de revisión y auditoría.
- `ft_visitas_trabajo`: eventos de check-in/out, hora de servidor y GPS.
- `evidencias`: módulo clásico POWER ON, separado de las fotos dinámicas.

## Requerimientos funcionales verificados
| Código | Función | Evidencia |
|---|---|---|
| RF-01 | Iniciar sesión según rol | Ingreso comprobado con técnico y supervisor |
| RF-02 | Publicar y consumir checklist | DEMO-0002, versión 2 |
| RF-03 | Cargar fotos obligatorias | 3 fotografías recibidas |
| RF-04 | Enviar a revisión | Estado `enviado` |
| RF-05 | Aprobar y observar | 2 aprobadas, 1 observada en fase intermedia |
| RF-06 | Corregir y reenviar | 1 registro histórico preservado |
| RF-07 | Finalizar | DEMO-0002 cerrado con fecha sincronizada |
| RF-08 | Registrar entrada/salida GPS | DEMO-PPP-001, 1 visita completada |
| RF-09 | Consultar indicadores | Panel con reportes CSV; indicador de visitas incorporado y pendiente de comprobación en navegador |

## Requerimientos no funcionales
- Control de acceso por roles y RLS, evitando lectura anónima de tablas operativas.
- Restricciones de cambios posteriores al cierre y conservación del historial de correcciones.
- Navegación responsiva (vistas comprobadas mediante capturas en tamaño móvil).
- Compilación y lint automáticos mediante GitHub Actions.
- Trazabilidad temporal: fecha registrada por el servidor para visitas/cierres.
- Privacidad: los datos GPS son información de ubicación sensible; requieren consentimiento informado, límites de acceso y una política de retención por definir.
- Riesgos no resueltos: original de imagen no almacenado, falta de geocerca por ausencia de coordenadas oficiales del sitio, y ausencia de ensayos de carga/concurrencia.

## Pruebas funcionales
- **DEMO-0002:** 6/6 pasos del flujo fotográfico completados, 3 fotos aprobadas, 1 corrección histórica y 1 cierre consistente.
- **DEMO-PPP-001:** check-in y check-out completos, GPS y precisión almacenados y visualizados en roles técnico/supervisor.
- **RLS de lectura:** usuario técnico sin asignación visualiza 0 trabajos/fotos/visitas/cierres; técnico vinculado visualiza los asignados. Falta prueba con dos técnicos que tengan distintos trabajos.

## Límites y tareas de cierre
1. Revisar funciones `SECURITY DEFINER` accesibles por usuarios autenticados, con pruebas negativas sin afectar registros productivos.
2. Activar protección contra contraseñas filtradas en Supabase Auth (configuración del proyecto).
3. Validar el reporte actualizado de visitas y exportación CSV con el supervisor.
4. Documentar geolocalización y tratamiento de datos personales (consentimiento, plazo de retención, permisos).
5. Realizar la prueba de dos técnicos con asignaciones distintas.
6. Preparar entregables docentes: matriz de riesgos, requisitos, capturas y presentación de sustentación.

## Avance de planificación
**Desarrollo funcional estimado: ~90 % antes de validar los reportes GPS.** Este número es una estimación de alcance, no una métrica automática ni certificación de seguridad. La implementación de interfaces no equivale a una prueba de integración aprobada.
