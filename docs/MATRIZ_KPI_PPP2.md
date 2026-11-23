# Matriz KPI para el informe PPP II — Force Evidencias

**Referencia:** documento Word de prácticas PPP II, pp. 11–12, matriz de cinco indicadores.  
**Fecha de corte:** 22/11/2026, hora Perú.  
**Alcance:** sistema piloto de registros de evidencia fotográfica; no es una comparación pretest/postest concluida.

## Matriz de indicadores: conservar los cinco del Word

| Código | Indicador | Fórmula operacional | Línea base declarada en Word | Meta del Word | Fuente de medición | Interpretación actual |
|---|---|---|---|---|---|---|
| PCE | Porcentaje de Completitud de Evidencias Fotográficas | 100 × (requisitos obligatorios cubiertos al **primer envío**) / (requisitos obligatorios del checklist en ese primer envío) | ≈ 65 % (**estimación por validar**) | ≥ 95 % | ft_kpi_primer_ciclo, checklist publicado y fotografías por requisito | Disponible para **nuevos trabajos** tras activar registro inicial |
| TPR | Tiempo Promedio de Revisión de Evidencias | Promedio de horas entre primer envío y **primera revisión completa**, por trabajo revisado | ≈ 24 h (**estimación por validar**) | ≤ 4 h | ft_kpi_primer_ciclo: primer_envio_en y primera_revision_en | Disponible solo para nuevos ciclos; el envío actual se sobrescribe al reenviar |
| PEV | Porcentaje de Evidencias Validadas en primera revisión | 100 × (fotografías aprobadas en **primera revisión**) / (fotografías revisadas en **primera revisión**) | ≈ 70 % (**estimación por validar**) | ≥ 90 % | ft_kpi_primer_ciclo: fotos_aprobadas_primera_revision y fotos_revisadas_primera_revision | Los 6/6 archivos finalmente aprobados **no equivalen** a PEV |
| CPF | Porcentaje de Casos de Prueba Funcional Aprobados | 100 × (casos aprobados) / (casos ejecutados) | No aplica (sin pruebas anteriores) | ≥ 95 % | Actas de pruebas con identificador, resultado, fecha y evidencia | El flujo piloto DEMO-0002 tiene **6/6 verificaciones**, pero no equivale a todos los casos de la batería de pruebas |
| PTSR | Porcentaje de Trabajos Aprobados Sin Reproceso | 100 × (trabajos con primera revisión completa y sin observaciones) / (trabajos con primera revisión completa) | Por medir | ≥ 85 % | ft_kpi_primer_ciclo: recuento de fotos observadas en primera revisión | Ambos trabajos cerrados del piloto registran correcciones, pero no se reconstruye la serie de primera revisión sin auditoría previa |

## Resultados diferenciados por clase de evidencia

**Datos piloto de Supabase comprobados:** 5 trabajos registrados, 2 finalizados, 6 fotografías dinámicas aprobadas, 4 evidencias clásicas POWER ON, 1 visita GPS completada y dos registros históricos de corrección. Estos contadores son operativos y no demuestran por sí mismos una mejora frente al proceso previo.

**Observación puntual DEMO-0002:** el requisito obligatorio 'parte trasera' exigía 3 fotografías y se enviaron 3 de 3; esa prueba ilustra completitud del trabajo, pero **no constituye una medición general de PCE con muestra representativa**.

**TPR histórico:** el esquema `ft_envios_revision` mantiene `enviado_en`/`revisado_en` pero al reenviar correcciones la función `ft_reenviar_correcciones` cambia `enviado_en` y vuelve `revisado_en` a NULL, perdiéndose las marcas del primer ciclo. Por eso no se debe usar la resta final como medición de TPR de primera revisión.

## Registro nuevo de primer ciclo

Se activó la tabla `ft_kpi_primer_ciclo` y sus disparadores para **capturar prospectivamente**:
- Primer envío con conteo de requisitos obligatorios y cubiertos.
- Primera revisión completa y conteo de fotos aprobadas/observadas.
- Conservación de esos valores ante posteriores correcciones y reenvíos.
- Lectura protegida por RLS, exclusivamente para supervisor activo; no escritura directa desde el cliente.

Al momento de instalación había **0 registros** en la nueva tabla. Esto es correcto: no se reconstruyeron valores de trabajos antiguos a partir de información incompleta.

## Indicadores implementados en el panel

El panel `Administración → Reportes operativos` muestra PCE, TPR, PEV, CPF y PTSR, cada uno con meta y tamaño de muestra. El CPF queda en **N/D** hasta integrar y aprobar un registro estructurado de casos; los demás KPI quedan **N/D** hasta contar con observaciones prospectivas. Los filtros de trabajo se aplican a los datos existentes.

**Recomendación académica:** para comparar línea base y postest se necesitan observaciones reales comparables del procedimiento previo (AS-IS) y del sistema (TO-BE), condiciones de medición equivalentes y validación del supervisor. Los números 65 %, 24 h y 70 % del Word siguen siendo estimaciones por validar y no deben presentarse como mejoras demostradas.

## Verificaciones pendientes
1. Crear un nuevo trabajo de prueba descartable con checklist y comprobar captura automática de primer envío.
2. Revisar por supervisor cada foto; validar que se registra una sola primera revisión completa.
3. Observar una foto, corregir y reenviar; comprobar que los valores iniciales permanecen intactos.
4. Validar en la pantalla el cálculo de PCE/TPR/PEV/PTSR con al menos dos casos de comportamiento distinto.
5. Preparar una batería CPF separada con casos negativos de seguridad; actualmente no existe una tabla de resultados de pruebas.
