# Fase 9 — Auditoría de Storage y privilegios RPC

**Fecha:** 23/11/2026 · **Sistema:** Force Evidencias · **Entorno:** proyecto Supabase vinculado al piloto.

## Resultado de inventario

- Los buckets `evidencias-dinamicas`, `evidencias-preview` y `referencias-evidencias` son privados.
- `evidencias-dinamicas`: **8 archivos**; **6** aparecen como fotografías actuales y **2** como versiones preservadas en `ft_fotos_historial`; **0** sin referencia observada.
- Restricción del bucket dinámico: JPEG y máximo **1 MB**.
- No se eliminaron objetos existentes.

## Correcciones implementadas

1. Se añadieron **3 políticas RLS** sobre `storage.objects`:
   - Lectura condicionada a supervisor activo o técnico activo vinculado al trabajo.
   - Inserción limitada a técnico activo y trabajo en proceso; con envío previo, solo se admite carga correspondiente a una fotografía observada y corrección habilitada.
   - Eliminación de miniatura huérfana permitida únicamente al técnico propietario, en los **primeros 15 minutos**, cuando la ruta no figure ni en `ft_evidencias_fotos` ni en el historial y el trabajo siga activo.
2. En `GestionFotosDinamicas.jsx`, tras una carga satisfactoria a Storage seguida de error de base de datos o RPC, se intenta limpiar **solo el archivo recién cargado**. Si la limpieza no puede confirmarse, se solicita revisión al supervisor. La limpieza no se intenta si la subida falló.
3. Se reforzaron `ft_enviar_trabajo_revision`, `ft_corregir_foto_observada` y `ft_reenviar_correcciones` para comprobar `tecnicos.activo IS TRUE` además del perfil técnico activo.
4. Ninguna de las tres funciones concede ejecución a `anon`. Las tres conservan ejecución para usuarios autenticados, con validación de identidad interna.

## Verificaciones de esta fase

- Las tres políticas Storage existen y fueron aplicadas después de una prueba SQL en transacción revertida.
- El técnico activo y el supervisor mantienen visibilidad SQL de los **8 objetos dinámicos** actuales.
- Las tres funciones RPC modificadas incluyen la comprobación explícita de vínculo técnico activo.
- Conteos de datos persistentes sin cambios: **5 trabajos, 6 fotografías dinámicas, 2 fotografías históricas, 8 archivos dinámicos**.
- La compilación y lint de GitHub Actions deben confirmarse para el commit más reciente.

## Limitaciones pendientes

- **No se hizo una prueba de upload/remove física a Storage desde un navegador.** La política se inspeccionó y la lectura se comprobó en SQL; hay que confirmar una carga fallida y su limpieza sin tocar evidencia de producción.
- Una respuesta HTTP fallida tras una escritura exitosa puede tener resultado ambiguo: la política RLS protege archivos ya referenciados para evitar borrar evidencia, pero no constituye prueba universal de tolerancia a fallos.
- No se revisaron uno a uno los privilegios y funciones de todos los buckets históricos.
- Las advertencias de Supabase por funciones `SECURITY DEFINER` no se eliminaron indiscriminadamente porque múltiples RPC son esenciales; requieren pruebas negativas y autorizaciones explícitas.
- La protección de contraseñas filtradas sigue limitada por el plan de Supabase.

## Próximo control antes de fusionar main

1. Verificar CI verde en el commit final del PR.
2. Probar una nueva carga de miniatura en trabajo descartable, o aislar un entorno QA con Storage separado.
3. Comprobar que la corrección y el historial no permitan retirar objetos referenciados.
4. Revisar evidencia y aceptación final del supervisor y docente.

**No se utiliza esta fase como medición del rendimiento empresarial ni como KPI de calidad de evidencia.**
