# Project Charter — Force Evidencias

**Nombre del proyecto:** Desarrollo de sistema web para la gestión centralizada y control de evidencias fotográficas en el área de operaciones de Force Telecom 2026  
**Organización beneficiaria:** Force Telecom Perú S.A.C., Operaciones  
**Ámbito académico:** Prácticas Preprofesionales II, Ingeniería de Sistemas  
**Metodología de gestión:** Scrum (adaptación académica a equipo pequeño)  
**Versión del acta:** 0.1, borrador de formalización. **No equivale a un documento aprobado o firmado.**  
**Fecha de consolidación:** 22 de noviembre de 2026  
**Responsable de implementación:** Practicante de Ingeniería de Sistemas  
**Patrocinador / validador propuesto:** Supervisor de Operaciones (**pendiente de aceptación y firma**)

## 1. Situación y justificación

En los trabajos de campo del área de Operaciones es necesario registrar y revisar evidencias fotográficas por sitio, requisito y etapa. Para esta propuesta se plantea centralizar el flujo y disminuir la dependencia de intercambios dispersos de archivos y mensajes. **El diagnóstico AS-IS y la magnitud de estos problemas deben corroborarse con el supervisor; no se presentan como mediciones realizadas.**

## 2. Objetivo general

Desarrollar e implementar un sistema web para centralizar la gestión y el control de evidencias fotográficas de los trabajos del área de Operaciones de Force Telecom Perú S.A.C., con asignaciones, listas de verificación versionadas, trazabilidad de revisión y consulta por roles durante 2026.

## 3. Objetivos específicos

1. Modelar y organizar tipos de proyecto, áreas, zonas, sitios, técnicos y trabajos.
2. Configurar checklists con requisitos, evidencias de referencia y versiones publicadas.
3. Facilitar la captura y carga de fotografías por técnico, con estado y GPS cuando esté disponible.
4. Implementar revisión, observación, corrección, historial y cierre por supervisor.
5. Proporcionar indicadores y exportaciones de trabajos, fotografías y visitas.
6. Comprobar integridad, seguridad por rol y funcionamiento del flujo principal mediante pruebas documentadas.

## 4. Alcance

**Incluye:** inicio de sesión y perfiles técnico/supervisor; catálogos; creación y asignación de trabajos; listas de verificación publicadas; almacenamiento de miniaturas; evidencia GPS de dispositivo; aprobación y observación; corrección con historial; cierre definitivo; check-in/check-out por trabajo; reportes con CSV y filtros; controles RLS y RPC.

**No incluye en la versión validada:** verificación de geocerca por sitio (aún sin coordenadas oficiales); preservación centralizada de archivos originales de máxima resolución; reconocimiento automático de calidad de fotos; integración con sistemas externos de Claro; indicadores de productividad atribuidos causalmente sin pretest/postest; aplicación nativa móvil.

## 5. Interesados y responsabilidades

| Interesado / rol | Responsabilidad prevista | Estado |
| --- | --- | --- |
| Supervisor de Operaciones | Validar requisitos, reglas de checklists y conformidad funcional | Pendiente de validación documental |
| Practicante / desarrollador | Análisis, desarrollo, pruebas, documentación y despliegue de prueba | Responsable identificado |
| Técnicos de campo | Registrar evidencias y visitas; reportar incidencias | Rol funcional probado |
| Supervisor del sistema | Asignar y revisar trabajos, aprobar y cerrar | Rol funcional probado |
| Docente PPP II | Revisar estructura, evidencias y criterios académicos | Evaluación académica, no rol del sistema |

**Interpretación Scrum adaptada:** Product Owner propuesto = supervisor de Operaciones; equipo de desarrollo = practicante; funciones de facilitación Scrum = responsable del proyecto. Estas designaciones requieren acuerdo de los participantes; no se afirma que hayan sido nombrados oficialmente.

## 6. Entregables

| Entregable | Condición de entrega | Situación |
| --- | --- | --- |
| Sistema web en Cloudflare Pages | Navegable por los roles autorizados | Versión de pruebas operativa |
| Base de datos y almacenamiento Supabase | RLS, RPC y buckets necesarios | Operativo; controles adicionales pendientes |
| Flujos técnico y supervisor | Carga → revisión → corrección → cierre | Probado en DEMO-0002, 6/6 |
| Registro de visitas GPS | Check-in y check-out con historial | Probado en DEMO-PPP-001 |
| Reportes y CSV | Indicadores agregados por trabajo | Verificado con exportación |
| Documento técnico | Arquitectura y requisitos RF/RNF | Borradores en /docs |
| Matriz de riesgos | Riesgos, impacto y respuesta | Borrador de 16 columnas |
| Diagramas AS-IS y TO-BE | Flujo anterior propuesto y flujo digital implementado | Diagramas preliminares |
| Cronograma Scrum | Sprints, hitos y evidencia de avance | Cronograma reconstruido, requiere validación |
| Informe final / sustentación | Capturas, resultados y acta de conformidad | Pendiente |

## 7. Criterios de aceptación

- Un técnico puede ver solamente los trabajos autorizados y cargar fotografías que satisfagan los requisitos del checklist publicado.
- El supervisor puede observar, aprobar, habilitar correcciones y cerrar únicamente cuando se cumplan los controles del servidor.
- Se conserva historial de fotografía corregida y fecha de cierre, con estados sincronizados.
- Las visitas de entrada y salida utilizan hora del servidor y GPS declarado por el dispositivo; la interfaz no las denomina prueba de presencia dentro del sitio.
- Los reportes distinguen evidencias clásicas y dinámicas y evitan exportar coordenadas GPS personales.
- Compilación y lint de GitHub Actions exitosos; las pruebas faltantes quedan explícitamente listadas.
- Conformidad del área de Operaciones y docente **pendiente** antes de considerar la entrega formal cerrada.

## 8. Indicadores propuestos — sin inventar resultados de mejora

| Indicador | Definición | Fuente y limitación |
| --- | --- | --- |
| Tasa de cierre | Trabajos finalizados / trabajos registrados × 100 | Tabla trabajos; muestra de pruebas |
| Tasa de aprobación | Fotos dinámicas aprobadas / fotos dinámicas registradas × 100 | ft_evidencias_fotos; no mide calidad objetiva |
| Índice de observaciones | Fotos con estado observado / fotos enviadas a revisión × 100 | Requiere captura histórica si se pretende medir acumulados |
| Completitud GPS | Fotos con coordenadas / fotos registradas × 100 | Coordenadas del dispositivo al cargar |
| Visitas completadas | Entradas con salida / visitas registradas × 100 | ft_visitas_trabajo, sin geocerca |
| Tiempo de revisión | Diferencia entre envío y revisión final | Se requiere análisis consistente de fechas y casos |
| Tiempo de búsqueda de evidencia | Tiempo medido antes y después por usuario/caso | **No medido todavía; requiere diseño pretest/postest** |

## 9. Riesgos y restricciones

Los riesgos detallados se encuentran en [MATRIZ_RIESGOS_PPP2_16_COLUMNAS.md](MATRIZ_RIESGOS_PPP2_16_COLUMNAS.md). Destacan privacidad GPS, credenciales, acceso cruzado, pérdida de originales y dependencia de servicios externos. Para aprobar los riesgos se necesita revisión del supervisor.

**Restricciones:** disponibilidad de conexión en campo, acceso a Supabase y Cloudflare, derechos de uso de fotografías de campo, recursos académicos y tiempo de revisión de responsables.

## 10. Control de cambios y autorización

El desarrollo se mantiene en la rama `audit-fixes/2026-11-22-fase1`, Pull Request #1 en borrador. **No fusionar ni publicar como producción hasta cumplir criterios pendientes y revisar con responsable.**

| Aprobación requerida | Responsable | Fecha | Firma |
| --- | --- | --- | --- |
| Alcance y requerimientos | Supervisor de Operaciones | Pendiente | Pendiente |
| Conformidad técnica y evidencias | Responsable del proyecto | Pendiente | Pendiente |
| Validación de estructura PPP II | Docente de prácticas | Pendiente | Pendiente |
