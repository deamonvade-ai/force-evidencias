# Cronograma Scrum reconstruido — Force Evidencias PPP II

**Estado:** propuesta reconstruida retrospectivamente a partir de hitos conocidos, NO bitácora oficial de Scrum.  
**Ventana de referencia:** 01/10/2026 – 30/11/2026.  
**Duración de sprint propuesta:** 2 semanas (con cierre de estabilización).  
**Validación requerida:** supervisor de Operaciones y docente; fechas de tareas se consideran planificadas o inferidas, no confirmaciones de ejecución.

## Calendario de sprints

| Sprint / fase | Ventana propuesta | Objetivo | Entregable y evidencia actual |
| --- | --- | --- | --- |
| S0 — Inicio | 01–04 oct | Alcance, responsables, diagnóstico inicial y backlog | Project Charter en borrador, RF/RNF |
| S1 — Estructura | 05–18 oct | Catálogos, roles, trabajos y plantillas | Catálogos y asignación presentes en repositorio; evidencia de prueba pendiente para todos |
| S2 — Evidencias | 19 oct–01 nov | Carga de fotos, checklists publicados, Storage, revisión | Módulos existentes; pruebas integrales posteriores |
| S3 — Consolidación | 02–15 nov | Corrección, historial, cierre, GPS y estabilidad | Módulos y SQL implementados; fechas exactas no inferibles del repositorio |
| S4 — Validación | 16–29 nov | Pruebas, seguridad, reportes, documentación PPP II | DEMO-0002, DEMO-PPP-001, CI, CSV y documentos de revisión |
| Cierre previsto | 30 nov | Revisión docente, aprobación del supervisor y decisión de publicación | Aún pendiente |

**Precisión:** el registro GitHub puede mostrar commits en fechas distintas de los sprints propuestos. Este plan no demuestra que los trabajos ocurrieran exactamente en esos periodos. Para el cronograma definitivo, sustituir las fechas por las verificadas en actas, commits y bitácora laboral.

## Product backlog priorizado

| ID | Historia / tarea | Prioridad | Criterio de terminado | Estado al corte |
| --- | --- | --- | --- | --- |
| PB-01 | Como supervisor, quiero administrar catálogos de sitios/proyectos | Alta | Catálogos operativos y controlados por rol | Implementado; pruebas específicas parciales |
| PB-02 | Como supervisor, quiero asignar trabajos | Alta | Técnico, sitio y tipo correctamente vinculados | Implementado |
| PB-03 | Como supervisor, quiero publicar checklists con imágenes de referencia | Alta | Versión inmutable utilizada por el trabajo | Validado para DEMO-0002 |
| PB-04 | Como técnico, quiero subir las fotos obligatorias | Alta | Resolución válida, Storage y contador correcto | Validado 3/3 |
| PB-05 | Como técnico, quiero enviar mi trabajo a revisión | Alta | RPC acepta envío completo | Validado |
| PB-06 | Como supervisor, quiero aprobar u observar fotos | Alta | Historial y estados consistentes | Validado |
| PB-07 | Como técnico, quiero corregir sin perder historial | Alta | Versión anterior conservada | Validado |
| PB-08 | Como supervisor, quiero cerrar el trabajo | Alta | Fecha, cierre y estado sincronizados | Validado |
| PB-09 | Como técnico, quiero registrar entrada y salida GPS | Media | Hora servidor, GPS, permisos por rol | Validado DEMO-PPP-001 |
| PB-10 | Como supervisor, quiero exportar indicadores | Media | Filtros, CSV y agregados consistentes | Validado; ajustes de CSV aplicados |
| PB-11 | Como responsable, quiero controles de seguridad verificables | Alta | Denegación roles y aislamiento entre técnicos | Parcial; prueba cruzada pendiente |
| PB-12 | Como practicante, quiero presentar documentación auditable | Alta | Charter, cronograma, riesgos, AS-IS/TO-BE, pruebas y evidencias | En desarrollo |
| PB-13 | Como administrador, quiero respaldo y recuperación | Media | Backup, restore ensayado | Pendiente |
| PB-14 | Como supervisor, quiero geocerca validada contra sitio | Baja / futuro | Sitio con coordenadas y política de privacidad aprobada | Fuera del alcance probado |

## Hitos y dependencias

| Hito | Dependencia | Estado |
| --- | --- | --- |
| H01 — Roles y catálogos | Charter y requisitos | Implementado |
| H02 — Trabajos asignables | H01 | Implementado |
| H03 — Checklists publicados | H01 | Implementado |
| H04 — Carga de evidencias | H02 + H03 | Validado |
| H05 — Revisión y correcciones | H04 | Validado |
| H06 — Cierre definitivo | H05 | Validado |
| H07 — Visitas GPS | H02 | Validado |
| H08 — Indicadores | H06 + H07 | Validado |
| H09 — Pruebas negativas | H02 + H05 + H07 | Parcial |
| H10 — Aprobación académica y publicación | H08 + H09 + documentación | Pendiente |

## Diagrama de secuencia temporal propuesta

```mermaid
gantt
    title Force Evidencias — plan retrospectivo provisional (oct–nov 2026)
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    section Inicio
    Alcance y backlog (referencial)     :2026-10-01, 4d
    section Desarrollo
    Catálogos y roles (referencial)      :2026-10-05, 14d
    Checklists y evidencias              :2026-10-19, 14d
    Revisión, cierre y estabilización    :2026-11-02, 14d
    section Validación
    Pruebas, seguridad y documentos      :2026-11-16, 14d
    section Cierre
    Revisión final prevista              :milestone, 2026-11-30, 0d
```

## Ceremonias Scrum propuestas

- **Sprint Planning:** acordar backlog objetivo, criterios de aceptación y responsabilidades.
- **Daily:** registrar impedimentos y avances del practicante; cuando haya campo, registro asincrónico.
- **Sprint Review:** demostrar versión implementada y recoger observaciones de supervisor.
- **Retrospective:** documentar errores, causas y acciones correctivas.
- **Definition of Done:** código compilado, autorizado por rol, prueba de flujo ejecutada, evidencia adjunta y cambio documentado.

Estas ceremonias figuran como **propuesta metodológica** y no como reuniones históricas demostradas; adjuntar actas reales si existen.

## Trabajo restante para el cierre

1. Completar prueba de permisos cruzados entre dos técnicos asignados; evaluar RPC privilegiadas en entorno controlado.
2. Confirmar cambios de Authentication y definir recuperación de cuenta.
3. Formalizar riesgos, privacidad GPS, retención y políticas de fotografías originales.
4. Reunir capturas, validar AS-IS con Operaciones y firmar Charter.
5. Obtener aceptación del docente y, entonces, decidir publicación de `main`.
