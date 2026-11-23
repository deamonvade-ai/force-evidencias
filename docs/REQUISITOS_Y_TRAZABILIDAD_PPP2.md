# Especificación y trazabilidad de requisitos — Force Evidencias (PPP II)

**Proyecto:** Desarrollo de sistema web para la gestión centralizada y control de evidencias fotográficas en el área de operaciones de Force Telecom 2026.  
**Método:** Scrum · **Corte:** noviembre de 2026 · **Documento:** borrador técnico sujeto a validación de Operaciones y docente.

## Actores y alcance

- **Técnico:** consulta sus trabajos, fotografías de referencia, registra evidencias y visitas GPS; envía y corrige cuando corresponde.
- **Supervisor:** configura catálogos, checklists y asignaciones, revisa fotografías, habilita correcciones, finaliza trabajos y consulta reportes.
- **Servicio de base de datos:** Supabase con autenticación, políticas RLS, funciones RPC, Storage y trazabilidad.
- **No incluido en el alcance validado:** geocerca por ubicación oficial del sitio, almacenamiento permanente del original de alta resolución, análisis automático de calidad fotográfica y administración masiva de trabajadores.

## Requisitos funcionales

| ID | Requisito | Actor | Criterio de aceptación | Estado | Evidencia |
| --- | --- | --- | --- | --- | --- |
| RF-01 | Acceder por cuenta y rol activo | Técnico y supervisor | Usuario activo inicia sesión y recibe menú según rol; no cambia al recuperar foco | Validado | Ingresos con ambos roles y corrección de sesión |
| RF-02 | Gestionar catálogos operativos | Supervisor | Crear o administrar áreas, zonas, sitios y tipos de proyecto | Implementado; pruebas específicas parciales | Componentes AdminPanel y catálogos |
| RF-03 | Publicar checklist versionado | Supervisor | Publicar requisitos con fotografía de referencia; conservar versión por trabajo | Validado en caso | DEMO-0002 versión 2 |
| RF-04 | Crear y asignar trabajos | Supervisor | El trabajo se vincula a proyecto, técnico y checklist compatible | Implementado; pruebas de variaciones pendientes | RPC ft_crear_trabajo y trabajos de prueba |
| RF-05 | Consultar trabajos propios | Técnico | Visualizar solo trabajos asignados y requisitos vigentes | Validado parcialmente | DEMO-0002; RLS con técnico sin asignación |
| RF-06 | Registrar fotos obligatorias | Técnico | Subir archivos JPEG con resolución mínima y recuento por requisito | Validado | DEMO-0002, 3/3 fotografías |
| RF-07 | Mostrar referencia y GPS por foto | Ambos | Ver referencia del checklist, GPS capturado o ausencia explícita | Validado | Capturas de técnico y supervisor |
| RF-08 | Enviar a revisión | Técnico | Cumplidos los mínimos, crear envío y bloquear carga ordinaria | Validado | DEMO-0002, envío confirmado |
| RF-09 | Aprobar y observar | Supervisor | Revisar una fotografía, registrar observación y mantener otras aprobadas | Validado | 1 observada y 2 aprobadas |
| RF-10 | Corregir y conservar historial | Técnico/supervisor | Sustituir solo foto observada, conservar versión previa y reenviar | Validado | DEMO-0002, 1 registro histórico |
| RF-11 | Finalizar trabajo | Supervisor | Solo cerrar si mínimos y aprobaciones son correctos; reflejar fecha y estado | Validado | DEMO-0002 cerrado; 2 cierres consistentes |
| RF-12 | Registrar visita GPS | Técnico | Registrar entrada y salida en sitio asociado, con hora servidor y GPS | Validado | DEMO-PPP-001, 1 visita completa |
| RF-13 | Consultar historial de visitas | Ambos | Técnico asignado y supervisor pueden ver eventos autorizados | Validado | Vistas técnico y supervisor DEMO-PPP-001 |
| RF-14 | Consultar y exportar reportes | Supervisor | Filtrar trabajos, ver KPIs y exportar CSV con visitas sin coordenadas | Validado con detalle menor corregido | Captura del panel y CSV enviado |
| RF-15 | Restringir operaciones por rol | Ambos | Técnico no crea/finaliza; supervisor no hace check-in | Validado para tres escenarios | Pruebas negativas fase 4 |
| RF-16 | Impedir acceso cruzado entre dos técnicos asignados | Sistema | El técnico A no consulta ni modifica trabajos de B y viceversa | Pendiente | Solo hay un técnico asociado a registro asignable |

## Requisitos no funcionales

| ID | Requisito | Medida o criterio propuesto | Estado y límite |
| --- | --- | --- | --- |
| RNF-01 | Autorización | RLS y validación interna en RPC, sin lectura anónima de tablas de negocio | RLS instalada; auditoría de 14 funciones privilegiadas pendiente |
| RNF-02 | Integridad | Bloquear cambios al finalizar, preservar historial, reflejar cierre en tablas | Probado con DEMO-0002 |
| RNF-03 | Compatibilidad y experiencia móvil | Formularios y vistas utilizables en móvil; sin volver al inicio al cambiar pestaña | Observado en capturas; no se hizo matriz completa de dispositivos |
| RNF-04 | Trazabilidad | Fecha del servidor en cierre y visitas, versión de checklist y usuario | Implementado y probado |
| RNF-05 | Seguridad de contraseñas | Configuración adecuada a cuentas internas; mínimo recomendado de 8 caracteres | Configuración 6 capturada; activar cambio tras revisar impacto |
| RNF-06 | Privacidad GPS | Acceso restringido, finalidad declarada, retención definida y sin coordenadas en CSV | Acceso y CSV comprobados; política de retención pendiente |
| RNF-07 | Disponibilidad | Procedimiento de respaldo, despliegue y recuperación | Pendiente de especificación medible y ensayo |
| RNF-08 | Calidad del software | `npm ci`, lint y build ejecutados automáticamente antes de integración | GitHub Actions en verde; sin pruebas E2E automatizadas |
| RNF-09 | Rendimiento | Tiempo aceptable de carga según dispositivo y conexión de campo | No medido; definir umbral con Operaciones |
| RNF-10 | Gestión documental | Índice, captura de pantallas, Gantt Scrum, matriz de riesgos, criterios de aceptación | Parcial; estructura final depende de docente |

## Matriz de pruebas y evidencia

**Escenario principal DEMO-0002:** 6/6 pasos completados: checklist → 3 fotos → envío → observación → corrección → aprobación → cierre.  
**Escenario GPS DEMO-PPP-001:** 1 visita con entrada y salida GPS; consultable por ambos roles, sin geocerca.  
**Reportes:** 5 trabajos, 2 finalizados, 6 fotografías dinámicas, 4 evidencias clásicas, 1 visita completa y 0 abiertas al momento de la captura.  
**Pruebas negativas:** tres denegaciones correctas por rol; dos intentos no concluyentes por transacción de solo lectura.  
**CI:** lint y compilación automatizadas en GitHub para la rama de correcciones.

## Cuestiones para validación de Operaciones

1. ¿Se exige GPS para **todas** las fotos, o se permiten excepciones justificadas?
2. ¿Qué plazo y base legítima aplican para conservar los datos de ubicación?
3. ¿Es necesario conservar la foto **original** además de la miniatura?
4. ¿Cuáles son los tiempos máximos de carga aceptables en redes móviles?
5. ¿Quién aprueba la matriz de riesgos y los criterios de cierre de trabajos?

**Nota de integridad:** los criterios marcados como propuestos no deben declararse requisitos formalmente aprobados hasta que el supervisor los valide. No atribuir indicadores de mejora empresarial sin pretest/postest medido sobre este sistema.
