# Procesos AS-IS y TO-BE — Force Evidencias

**Proyecto:** Gestión centralizada y control de evidencias fotográficas del área de Operaciones, Force Telecom Perú S.A.C.  
**Revisión:** borrador para validación del supervisor de Operaciones.  
**Advertencia metodológica:** no se cuenta en el repositorio con un levantamiento formal firmado del proceso actual. El **AS-IS presentado es una hipótesis de diagnóstico** que requiere observación y validación; el **TO-BE representa el flujo implementado y comprobado** con trabajos de prueba.

## AS-IS: proceso previo propuesto para validar

Hipótesis de flujo operativo basado en intercambio manual de fotografías. **No afirmar todavía que todos los técnicos o sitios funcionan así, ni que se hayan medido los tiempos o errores.**

```mermaid
flowchart TD
    A["Supervisor asigna trabajo"] --> B["Técnico recibe instrucciones y checklist por canales existentes"]
    B --> C["Técnico realiza actividad en campo"]
    C --> D["Toma fotografías con el dispositivo"]
    D --> E["Envía imágenes por el canal de comunicación disponible"]
    E --> F{"¿Evidencias legibles y completas?"}
    F -- "No" --> G["Supervisor solicita aclaración o nueva fotografía"]
    G --> D
    F -- "Sí" --> H["Supervisor confirma conformidad por el canal utilizado"]
    H --> I["Archivos e intercambio quedan distribuidos"]
```

### Posibles debilidades a confirmar

| Hipótesis | Consecuencia esperada | Método para verificar |
| --- | --- | --- |
| Evidencias en varios canales/dispositivos | Búsqueda más lenta | Observar cómo se recupera una foto anterior |
| Requisitos no vinculados a cada fotografía | Revisiones manuales y repeticiones | Entrevista y muestreo de checklists |
| Correcciones sin historial único | Menor trazabilidad | Comparar fotos originales y correcciones |
| Consolidación manual del reporte | Trabajo administrativo adicional | Medir tiempo de generación de un reporte |
| Posibilidad de omitir GPS y hora | Dificultad de contextualizar carga | Revisar ejemplos reales con consentimiento |

Ninguna de estas hipótesis constituye un resultado de investigación sin evidencia de campo.

## TO-BE: proceso con sistema Force Evidencias

```mermaid
flowchart TD
    A["Supervisor registra o selecciona un sitio y tipo de proyecto"] --> B["Publica checklist versionado con referencias"]
    B --> C["Crea y asigna trabajo a técnico activo"]
    C --> D["Técnico inicia sesión y visualiza su trabajo"]
    D --> E["Registra visita GPS de entrada, cuando corresponde"]
    E --> F["Carga fotografías por etapa y requisito"]
    F --> G{"¿Cumple mínimos de fotos?"}
    G -- "No" --> F
    G -- "Sí" --> H["Envía trabajo a revisión"]
    H --> I["Supervisor evalúa cada fotografía"]
    I --> J{"¿Hay observaciones?"}
    J -- "Sí" --> K["Supervisor habilita correcciones"]
    K --> L["Técnico reemplaza fotografías observadas"]
    L --> M["Se conserva historial de la versión anterior"]
    M --> N["Técnico reenvía correcciones"]
    N --> I
    J -- "No" --> O["Servidor valida requisitos y todas las fotos aprobadas"]
    O --> P{"¿Cierre permitido?"}
    P -- "No" --> I
    P -- "Sí" --> Q["Supervisor finaliza trabajo"]
    Q --> R["Se registra cierre, fecha y estado finalizado"]
    R --> S["Supervisor consulta indicadores y exporta CSV"]
    E -. "Al terminar visita" .-> T["Técnico registra salida GPS"]
```

**Reglas importantes del TO-BE:** el check-in/check-out es independiente de la revisión fotográfica; no existe geocerca contra coordenadas oficiales; el original de la imagen no se archiva necesariamente en Supabase.

## Roles y puntos de control

| Responsable | Actividad | Control |
| --- | --- | --- |
| Supervisor | Publica versión del checklist | Requisitos y fotos de referencia definidos |
| Supervisor | Crea y asigna trabajo | Técnico y sitio asociados; versión compatible |
| Técnico | Consulta y carga fotos | Rol, mínimos, resolución y datos de carga |
| Técnico | Envía a revisión | Completitud mínima por requisito |
| Supervisor | Aprueba/observa | Observación obligatoria si rechaza |
| Técnico | Corrige y reenvía | Solo fotos observadas; conserva historial |
| Supervisor | Finaliza | Aprobaciones y requisitos obligatorios verificados en Supabase |
| Técnico | Check-in/out | GPS y hora del servidor; permiso y precisión |
| Supervisor | Reporta | Datos agregados y CSV sin coordenadas personales |

## Diferencias funcionales previstas

| Dimensión | AS-IS (hipótesis) | TO-BE (verificado en pruebas) |
| --- | --- | --- |
| Recepción de evidencias | Comunicación y archivos dispersos | Evidencias organizadas por trabajo/requisito |
| Checklist | Control que puede ser manual | Versión publicada asignada por proyecto |
| Revisión | Observaciones en el canal | Estado aprobado/observado en base de datos |
| Corrección | Reenvío de fotos | Sustitución con historial y observación |
| Cierre | Confirmación manual | RPC de cierre y estado sincronizado |
| Visita | Registro de campo sujeto a práctica local | Entrada/salida con hora y GPS de dispositivo |
| Indicadores | Consolidación que se debe evaluar | Panel de trabajos, evidencias y visitas |

## Validación necesaria

El supervisor de Operaciones debe revisar el AS-IS, anotar diferencias y confirmar qué partes eran realmente manuales, digitales o mixtas. Solo después se podrá afirmar que TO-BE reemplaza específicamente esos pasos. No declarar reducción de tiempos o mejora de productividad hasta medir una línea base y un resultado posterior.
