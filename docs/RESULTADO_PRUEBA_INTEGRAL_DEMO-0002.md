# Resultado de la prueba integral — Force Evidencias

**Fecha de ejecución:** 22 de noviembre de 2026 (hora de Perú)  
**Trabajo de prueba:** `DEMO-0002`  
**Entorno:** Cloudflare Pages, rama `audit-fixes/2026-11-22-fase1`  
**Roles ejercidos:** técnico y supervisor  
**Resultado:** 6 de 6 verificaciones satisfactorias.

## Evidencia funcional observada

| N.º | Verificación | Evidencia observada | Resultado |
|---|---|---|---|
| 1 | Técnico visualiza checklist | Versión publicada 2, etapa «etapa prueba», requisito «parte trasera» y fotografía de referencia | Aprobado |
| 2 | Técnico carga fotografías | Se almacenaron 3 de 3 fotografías obligatorias | Aprobado |
| 3 | Técnico envía a revisión | Supervisor visualizó el envío y las 3 fotografías pendientes | Aprobado |
| 4 | Supervisor observa y habilita corrección | Una fotografía observada, dos aprobadas; transición a estado `correccion` | Aprobado |
| 5 | Técnico corrige y reenvía | Fotografía 1 sustituida y reenviada; se conservó el historial de la versión anterior | Aprobado |
| 6 | Supervisor aprueba y finaliza | 3 fotografías aprobadas, 0 observadas, 0 pendientes y cierre definitivo | Aprobado |

Las pantallas de ambos roles se verificaron con capturas aportadas por el usuario durante las pruebas.

## Verificación posterior al cierre en Supabase (consultas de lectura)

- Estado de `trabajos` para `DEMO-0002`: `finalizado`.
- `fecha_finalizacion`: 2026-11-23 01:27:34 UTC (22/11/2026, 20:27:34 en Perú).
- Filas de cierre asociadas en `ft_cierres_trabajo`: **1**.
- Fotografías en `ft_evidencias_fotos`: **3**, todas con estado `aprobada`.
- Historial de `ft_fotos_historial`: **1** registro.
- Envío en `ft_envios_revision`: estado final de revisión `revisado`.
- Base completa: **5** trabajos, **2** finalizados (40 %).
- Consistencia de cierres: **2 de 2** con estado finalizado y fecha de finalización.

**Nota:** El estado del envío `revisado` se refiere a la revisión de fotografías; el estado final del trabajo se registra como `finalizado`.

## GPS

- De las 3 fotografías inicialmente cargadas, 2 tenían coordenadas GPS y 1 no.
- El módulo se actualizó para mostrar el estado de captura GPS, coordenadas, precisión y enlace a mapa.
- Este GPS corresponde a la ubicación del dispositivo al cargar cada fotografía, no necesariamente al sitio donde se tomó.
- El módulo de registro de visitas GPS (check-in/check-out) sigue pendiente y es independiente del GPS de fotografías.

## Alcance y pendientes

Esta prueba confirma el flujo funcional para **un trabajo de prueba con una cuenta técnica y una supervisora**. No equivale a una auditoría completa de seguridad o carga. Permanecen pendientes:
- Pruebas negativas entre cuentas de distintos técnicos.
- Revisión individual de funciones privilegiadas accesibles para `authenticated`.
- Protección de contraseñas filtradas en Supabase Auth.
- Registro de visitas a sitios y su verificación geográfica.
- Preparación de la memoria técnica y materiales de sustentación.

**Política de despliegue:** Mantener PR #1 como borrador hasta terminar la revisión del proyecto. No fusionar todavía a `main`.
