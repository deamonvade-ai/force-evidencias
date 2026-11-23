# Índice de evidencias y guía de sustentación — PPP II

**Proyecto:** Force Evidencias — Gestión centralizada y control de evidencias fotográficas.  
**Estado:** guía de organización; **las capturas no están incrustadas en este archivo**. Se deben adjuntar solo imágenes aprobadas para uso académico, evitando mostrar datos personales o ubicaciones exactas innecesarias.

## Tabla de evidencias disponibles o por recopilar

| Código | Evidencia / pantalla | Estado | Qué demuestra |
| --- | --- | --- | --- |
| EV-01 | Acceso del técnico y listado de trabajos | Observado en pruebas; adjuntar captura seleccionada | Autenticación y rol técnico |
| EV-02 | Acceso del supervisor y Administración | Observado; adjuntar captura | Roles, gestión de catálogos |
| EV-03 | Checklist publicado versión 2 con referencia | Observado en DEMO-0002 | Checklist versionado |
| EV-04 | Tres fotografías 3/3 cargadas | Observado en DEMO-0002 | Captura y completitud |
| EV-05 | Supervisor revisa fotos pendientes | Observado en DEMO-0002 | Flujo de revisión |
| EV-06 | Dos aprobadas y una observada | Observado en DEMO-0002 | Observaciones |
| EV-07 | Técnico corrige la fotografía 1 | Observado en DEMO-0002 | Corrección selectiva |
| EV-08 | Historial de correcciones | Observado en DEMO-0002 | Trazabilidad |
| EV-09 | Trabajo finalizado | Observado en DEMO-0002 | Cierre y estado |
| EV-10 | Entrada y salida GPS del técnico | Observado en DEMO-PPP-001 | Visita |
| EV-11 | Visitas GPS vistas por supervisor | Observado en DEMO-PPP-001 | Seguimiento por rol |
| EV-12 | Panel de reportes GPS | Observado; adjuntar captura | KPI operativos |
| EV-13 | CSV exportado con visitas | Verificado en conversación; adjuntar archivo depurado | Exportación |
| EV-14 | GitHub Actions con lint/build | Verificado en repositorio | Calidad de compilación |
| EV-15 | Matriz de riesgos y requisitos | Documentos creados | Gestión PPP II |
| EV-16 | Prueba cruzada entre dos técnicos | Pendiente | Aislamiento real |
| EV-17 | Políticas de retención y acceso GPS | Pendiente de aprobación | Privacidad y controles |

## Narrativa recomendada para exposición corta

1. **Problema y objetivo:** explicar por qué gestionar evidencias por trabajo, etapa y requisito.
2. **Arquitectura:** React + Vite, Supabase (Auth, PostgreSQL, Storage), Cloudflare Pages.
3. **Proceso TO-BE:** asignación → carga → revisión → observación → corrección → cierre.
4. **Demostración:** usar resultados de DEMO-0002; luego visita GPS DEMO-PPP-001.
5. **Indicadores:** 5 trabajos, 2 finalizados, 6 fotos dinámicas aprobadas, 1 visita completada **en el momento del corte de pruebas**. Son registros de demostración, no resultados de mejora antes/después.
6. **Cierre:** seguridad por roles, limitaciones honestas y trabajo pendiente.

## Precauciones para una presentación pública

- No mostrar contraseñas, tokens, URL con credenciales o claves de servicios.
- Ocultar o difuminar coordenadas GPS exactas si no son necesarias.
- No mostrar información de clientes o equipos ajenos sin autorización.
- Identificar claramente los datos DEMO como pruebas.
- No atribuir causalidad ni mejora de productividad si no existe línea base medida.
