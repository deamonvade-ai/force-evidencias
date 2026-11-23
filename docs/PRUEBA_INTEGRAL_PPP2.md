# Prueba integral Force Evidencias — PPP II
Fecha: 22/11/2026
Entorno: Cloudflare Pages, rama `audit-fixes/2026-11-22-fase1`
PR: #1 (borrador; no fusionar hasta completar las verificaciones)

## Preparación
- [ ] Elegir un trabajo **descartable** o confirmar que se puede alterar `DEMO-0002`, que tiene una versión de checklist asignada y no tiene fotografías ni envíos de revisión.
- [ ] Usar una cuenta activa de técnico vinculada al trabajo y otra de supervisor. Nunca compartir contraseñas.
- [ ] Identificar los requisitos obligatorios, mínimos de fotografías y fotos de referencia.
- [ ] Tener fotos de **prueba** sin datos personales de terceros. Autorizar la geolocalización solo para pruebas en un lugar apropiado.
- [ ] Registrar capturas antes y después de cada transición.

## Flujo funcional (sobre un trabajo de prueba)
| Paso | Rol | Acción | Resultado esperado |
|---|---|---|---|
| 1 | Supervisor | Abrir el trabajo asignado | Se presenta su checklist publicado y el técnico asignado |
| 2 | Técnico | Abrir el mismo trabajo | Aparecen las etapas, requisitos, fotos de referencia y máximo por requisito |
| 3 | Técnico | Subir fotografías de prueba hasta cumplir mínimos | Fotos visibles con estado pendiente; recuento actualizado |
| 4 | Técnico | Enviar trabajo a revisión | Se crea un envío y se bloquea la incorporación ordinaria de nuevas fotos |
| 5 | Supervisor | Observar **una** foto con una explicación concreta | Foto observada; otras fotos se pueden aprobar |
| 6 | Supervisor | Terminar de revisar las fotos y habilitar corrección | Envío pasa a estado de corrección |
| 7 | Técnico | Sustituir foto observada y reenviar | Queda historial de la foto anterior; vuelve a pendiente |
| 8 | Supervisor | Aprobar la foto reenviada | Todas las fotografías requeridas quedan aprobadas |
| 9 | Supervisor | Finalizar el trabajo **solo si es descartable** | Registro de cierre, estado finalizado y fecha de finalización |
| 10 | Ambos | Salir y volver a entrar | Estados y evidencias siguen consistentes |
| 11 | Supervisor | Administración → Reportes operativos | El conteo refleja los datos nuevos y el CSV se exporta |

## Pruebas negativas de autorización
- [ ] Técnico A no ve trabajos ni fotografías de otro técnico.
- [ ] Técnico no puede aprobar ni finalizar trabajos.
- [ ] Usuario sin iniciar sesión no puede abrir imágenes privadas.
- [ ] Nadie puede agregar/corregir fotografías después de un cierre.
- [ ] Un técnico no puede acceder a referencias ajenas a versiones de sus propios trabajos.

## Criterios de aprobación
- [ ] Sin pantallas en blanco ni errores críticos en consola.
- [ ] Sin errores inesperados de RLS o Storage.
- [ ] Las observaciones y correcciones conservan la trazabilidad.
- [ ] Los reportes y su exportación concuerdan con la base de datos.
- [ ] Comprobaciones de CI (lint y build) en verde.

## Hallazgos pendientes fuera de esta prueba
- Revisar protección de contraseñas filtradas en Authentication.
- Revisar uso de SECURITY DEFINER por usuarios autenticados; advertencias no equivalen a una vulnerabilidad demostrada.
- Registro de visitas GPS (check-in/check-out) anunciado como pendiente.
- Verificar tratamiento de foto original, privacidad y retención de geolocalización.

**Importante:** ejecutar pasos 3–9 modifica el trabajo y archivos reales de Supabase y puede ser irreversible después del cierre. No hacerlo con registros de la empresa que deban conservarse.
