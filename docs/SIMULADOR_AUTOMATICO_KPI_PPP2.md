# Simulador automático de Force Evidencias — demostración de KPI

**Estado:** demostración local, datos 100 % sintéticos. **No guarda datos en Supabase.**

## Acceso
Supervisor → Administración → Simulación automática KPI → Ejecutar demostración.

## Recorrido automatizado
1. Creación ficticia de dos trabajos de redes (`SIM-KPI-001` y `SIM-KPI-002`).
2. Asignación ficticia de técnico y checklist con un requisito de tres fotos.
3. Carga simulada de seis imágenes ilustrativas propias (SVG con rótulo «IMAGEN SIMULADA»).
4. Primer envío de ambos trabajos a revisión.
5. Aprobación de 3/3 en el primer trabajo; aprobación de 2/3 y observación de 1/3 en el segundo.
6. Sustitución ilustrativa de la foto observada y registro de historial de corrección.
7. Reenvío ficticio, aprobación final y cierre de ambos trabajos.
8. Presentación de indicadores calculados con números inventados explícitamente.

## Resultados del escenario (NO son métricas de Force Telecom)

| KPI | Cálculo ficticio | Resultado ilustrativo |
| --- | --- | --- |
| PCE | 2 requisitos obligatorios cubiertos / 2 requisitos | 100 % |
| TPR | (1 h + 3 h) / 2 primeros ciclos | 2,00 h |
| PEV | (3 + 2) fotografías aprobadas inicialmente / 6 revisadas | 83,3 % |
| CPF | No hay acta real de pruebas, no corresponde calcularlo desde un guion | N/D |
| PTSR | 1 trabajo sin observaciones / 2 primeros ciclos revisados | 50,0 % |

Los tiempos son elegidos para explicar la fórmula, no medidos con cronómetro ni extraídos de registros de la compañía. El caso 2 incluye una corrección, por eso PEV y PTSR son inferiores a 100 % aunque se cierre satisfactoriamente.

## Para el informe académico
Las imágenes ilustrativas y resultados del simulador pueden usarse **solo** como material de presentación técnica rotulado «SIMULACIÓN». No se deben utilizar para probar el desempeño operativo real, sustentar un postest o afirmar mejoras contra las líneas base estimadas del Word (65 %, 24 h, 70 %). El sistema real tiene un registro separado `ft_kpi_primer_ciclo` para medir futuros trabajos.

## Limitaciones
- No ejecuta las RPC de crear, subir, aprobar o cerrar ni prueba las políticas RLS.
- No demuestra que las cargas de fotos, el Storage o los permisos funcionen bajo concurrencia.
- No cambia los cinco indicadores reales del panel de Reportes operativos.
- Para el CPF real se requieren casos ejecutados y documentados con resultado verificable.

**Validación sugerida:** usar la simulación para explicar el flujo, y citar por separado las pruebas reales DEMO-0002 (6/6) y DEMO-PPP-001 (visitas GPS).
