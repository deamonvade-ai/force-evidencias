# CPF — Registro de pruebas funcionales automatizadas (PPP II)

## Objetivo
Medir el **Porcentaje de Casos de Prueba Funcional Aprobados** de Force Evidencias, KPI del informe PPP II:

`CPF = (casos funcionales aprobados / casos funcionales ejecutados) × 100` · Meta documental: **≥ 95 %**.

Un caso omitido o pendiente **no** se cuenta como ejecutado. Si no hay casos ejecutados, el CPF es **N/D**. Los casos fallidos sí integran el denominador.

## Ejecución verificable

Desde el repositorio:

```bash
npm ci
npm run test:cpf
npm run build
```

`npm run test:cpf` ejecuta cada assertion con Node.js contra funciones puras usadas por el frontend en `src/lib/validacionesOperativas.js` y crea `public/qa/cpf-latest.json`. Cada `npm run build` ejecuta la batería antes de compilar (`prebuild`). Ante una prueba fallida, el proceso termina con error y la compilación no continúa.

El archivo registra: ID, grupo, nombre, estado aprobado/fallido, duración en milisegundos, fecha de ejecución y commit (si el entorno lo informa). **El reporte no declara como aprobado un caso no ejecutado.**

GitHub Actions publica el resultado como artefacto `cpf-resultados-...` aunque la compilación falle; la rama de Cloudflare despliega `qa/cpf-latest.json` con la compilación que se haya publicado exitosamente.

## Cobertura: 30 pruebas automáticas

| Módulo | Casos | Qué se verifica |
|---|---|---|
| Fotografías | CPF-001 a CPF-008 | Resolución horizontal/vertical, tamaños inválidos y brillo |
| Checklist | CPF-009 a CPF-012 | Mínimos de fotos y requisitos obligatorios/opcionales |
| Revisión | CPF-013 a CPF-015 | Condición de revisión por estado de envío y foto |
| Corrección | CPF-016 a CPF-019 | Condiciones para observar y corregir |
| Cierre | CPF-020 a CPF-022 | Aprobaciones y bloqueo de cierres incompletos |
| KPI | CPF-023 a CPF-024 | Fórmulas del primer ciclo y tratamiento de datos ausentes |
| CPF | CPF-025 a CPF-026 | Conteo de aprobaciones/fallos y denominador no nulo |
| Storage | CPF-027 a CPF-030 | Recuperación de cargas fallidas: ruta permitida, ruta inválida, eliminación rechazada y resultado vacío (mocks) |

**La cifra de CPF únicamente representa la proporción aprobada dentro de los 30 casos implementados**, no el 100 % de los requisitos del sistema. El panel muestra los resultados individuales y una advertencia del alcance.

## Limitaciones y pruebas pendientes

Esta batería ejecuta código real de reglas compartidas con la aplicación y pruebas con respuestas simuladas de Storage, pero **NO** ejecuta desde el navegador el flujo completo de trabajo ni verifica Supabase Authentication, políticas RLS, RPC, Storage, geolocalización, accesibilidad o rendimiento. Las pruebas manuales anteriores (DEMO-0002 y DEMO-PPP-001) siguen documentadas por separado y no se suman al CPF de esta batería para evitar mezclar denominadores.

Una prueba automatizada con datos ficticios es válida como evidencia de comportamiento de software **dentro del alcance efectivamente ejecutado**. No es una intervención real de campo ni evidencia de que se alcanzó una mejora empresarial frente al pretest estimado del Word.

## Uso académico

Supervisor → Administración → Reportes operativos → **CPF — Pruebas automáticas de reglas funcionales**.

Se puede consultar el registro JSON asociado a la versión desplegada. En el informe se debe citar fecha, versión, número de casos aprobados/ejecutados, fallos y alcance. Para sostener un CPF global representativo hay que ampliar la cobertura a las principales historias de usuario y a casos negativos de autorización.
