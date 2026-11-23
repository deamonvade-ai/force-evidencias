# Force Evidencias — Operaciones

Sistema web para la gestión centralizada y el control de evidencias fotográficas, checklists por versión, revisión del supervisor, registro de visitas GPS e indicadores operativos. Proyecto académico de Prácticas Preprofesionales II desarrollado para el contexto de Force Telecom Perú S.A.C. (2026).

> **Estado:** prototipo funcional validado con trabajos de prueba. No interpretar las demostraciones como una certificación de seguridad ni como autorización de uso productivo.

## Tecnologías

- React 19 + Vite 8, aplicación web instalable (PWA).
- Supabase: Authentication, PostgreSQL, políticas RLS, Storage y RPC.
- Cloudflare Pages para despliegue.
- GitHub Actions para lint y compilación.

## Inicio local

Requisitos: Node.js compatible con Vite 8 y npm.

```bash
git clone https://github.com/deamonvade-ai/force-evidencias.git
cd force-evidencias
npm ci
```

Crea el archivo `.env.local` a partir de `.env.example`, y configura los valores **públicos** del proyecto:

```dotenv
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_TU_CLAVE_PUBLICA
```

**Nunca pongas en Vite claves secretas, `service_role`, tokens o contraseñas.** Las variables con prefijo `VITE_` estarán disponibles en el navegador. El archivo `.env.local` debe permanecer fuera del repositorio.

```bash
npm run dev
```

Abre la dirección que muestre Vite, normalmente `http://localhost:5173`. Si la página aparece en blanco tras clonar el proyecto, comprueba primero `.env.local` y la consola del navegador.

## Verificación antes de publicar

```bash
npm run lint
npm run build
```

El sistema requiere una base de datos Supabase con tablas, permisos, políticas, Storage y funciones RPC compatibles. Los parches SQL incrementales presentes en `database/patches` **no sustituyen una migración inicial completa** ni deben ejecutarse sin revisar dependencias y respaldo.

## Funciones principales

- Técnico: consultar trabajos asignados, visualizar checklist, subir fotografías, gestionar correcciones, registrar entrada y salida GPS.
- Supervisor: administrar catálogos y trabajos, publicar checklists, revisar observaciones, aprobar, cerrar y exportar reportes.
- Trazabilidad: versiones de checklist, estados, fotografías corregidas, fechas y ubicación registrada por el dispositivo.

El GPS de las fotografías y las visitas no constituye una prueba de presencia dentro del sitio asignado sin coordenadas oficiales de referencia y validación de geocerca. Se almacenan miniaturas de fotografía: los originales permanecen en el dispositivo.

## Estructura y documentación

- `src/`: frontend y componentes por función.
- `database/patches/`: cambios incrementales y scripts de reversión existentes.
- `docs/PROJECT_CHARTER_PPP2.md`: alcance, objetivos, roles y criterios propuestos.
- `docs/CRONOGRAMA_SCRUM_PPP2.md`: cronograma retrospectivo **provisional** y backlog.
- `docs/PROCESOS_ASIS_TOBE_PPP2.md`: procesos AS-IS hipotético y TO-BE implementado.
- `docs/REQUISITOS_Y_TRAZABILIDAD_PPP2.md`: requisitos y pruebas.
- `docs/MATRIZ_RIESGOS_PPP2_16_COLUMNAS.md`: evaluación de riesgos pendiente de validación.
- `docs/INDICE_EVIDENCIAS_SUSTENTACION_PPP2.md`: guion de capturas y evidencias.
- `docs/RESULTADO_PRUEBA_INTEGRAL_DEMO-0002.md`: prueba de revisión, corrección y cierre.
- `docs/VALIDACION_VISITAS_GPS_Y_RLS.md`: validación básica de visitas y RLS.

## Estado de publicación

La rama `audit-fixes/2026-11-22-fase1` y el Pull Request #1 permiten validar cambios antes de fusionarlos a `main`. Se requiere revisión final de seguridad, pruebas pendientes de autorización y aprobación del área responsable antes de publicar como versión definitiva.
