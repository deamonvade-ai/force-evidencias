# Revisión de funciones privilegiadas — Force Evidencias
Fecha: 22/11/2026. Inspección read-only en Supabase; no se ejecutaron RPC mutadoras.

## Estado de seguridad
- Se identificaron **14 funciones SECURITY DEFINER ejecutables por `authenticated`** (incluye dos RPC de visitas).
- Se verificó que las 14 emplean comprobaciones de identidad o autorización basadas en `auth.uid()`, rol o vínculo al trabajo. Esta revisión de texto no equivale a una prueba negativa completa.
- **0** funciones privilegiadas se encontraron ejecutables por `anon` en esta consulta.
- `ft_impedir_edicion_cerrada` y `rls_auto_enable` no son ejecutables por `authenticated` y su uso es interno de disparadores.
- Advertencia adicional de Auth: protección contra contraseñas filtradas deshabilitada.

## Categorías y tratamiento propuesto
| Grupo | Funciones | Revisión siguiente |
|---|---|---|
| Consulta de supervisor | `es_supervisor`, `es_supervisor_activo`, `ft_es_supervisor` | Conservar acceso solo si lo exigen las políticas RLS; revisar dependencia antes de revocar |
| Gestión supervisora | `ft_crear_trabajo`, `ft_asignar_version_trabajo`, `ft_publicar_checklist`, `ft_revisar_foto_dinamica`, `ft_habilitar_correccion`, `ft_finalizar_trabajo` | Probar autorización y estados con rol técnico en ambiente descartable |
| Flujo del técnico | `ft_enviar_trabajo_revision`, `ft_corregir_foto_observada`, `ft_reenviar_correcciones` | Probar que el técnico solo actúe sobre trabajos propios y no finalizados |
| Visitas | `ft_registrar_checkin`, `ft_registrar_checkout` | Probar rol, trabajo activo, GPS válido, visita abierta y concurrencia |

## Criterio de seguridad
Las advertencias de `SECURITY DEFINER` indican una **superficie privilegiada expuesta a usuarios autenticados**, no prueban por sí solas una vulnerabilidad explotable. Algunas RPC necesitan ejecutarse desde el frontend; revocar `EXECUTE` sin diseño alternativo rompería las operaciones.

Antes de una modificación de permisos se necesitan:
1. Inventario completo de invocaciones de frontend y políticas dependientes.
2. Pruebas negativas en un proyecto de prueba o transacciones aisladas, sin alterar evidencia real.
3. Revisar argumentos no confiables y comprobar autorizaciones dentro de cada RPC.
4. Cambios SQL con reversión y comprobación de regresiones.

## Protección de contraseñas
La advertencia **Leaked Password Protection Disabled** se configura en Supabase Auth y se debe habilitar cuando el plan/configuración lo permita. No se cambió esta configuración desde esta revisión.

Referencia: https://supabase.com/docs/guides/observability/advisors?queryGroups=lint&lint=0029_authenticated_security_definer_function_executable
