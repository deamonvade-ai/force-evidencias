import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { casos } from "../tests/casosCpf.mjs";
import { calcularCpf } from "../src/lib/validacionesOperativas.js";

const resultados = [];
for (const { id, grupo, nombre, probar } of casos) {
  const inicio = process.hrtime.bigint();
  try {
    await probar();
    resultados.push({ id, grupo, nombre, estado:"aprobado", duracion_ms: Number(process.hrtime.bigint()-inicio)/1e6 });
    process.stdout.write("✓ "+id+" "+nombre+"\n");
  } catch (err) {
    resultados.push({ id, grupo, nombre, estado:"fallido", duracion_ms: Number(process.hrtime.bigint()-inicio)/1e6, detalle: String(err?.message || err).slice(0,500) });
    process.stderr.write("✗ "+id+" "+nombre+"\n"+String(err?.message || err)+"\n");
  }
}
const total=calcularCpf(resultados);
const salida={
  tipo:"pruebas_automatizadas_reglas",
  origen:"node:assert contra funciones utilizadas por el frontend de Force Evidencias",
  alcance:"Reglas de tamaño/brillo, mínimos de checklist, estados de revisión/corrección/cierre y fórmulas KPI. No prueba Supabase, RLS, Storage, permisos reales o navegación extremo a extremo.",
  fecha_ejecucion:new Date().toISOString(),
  commit:process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || null,
  ...total,
  casos:resultados
};
const dir=join(process.cwd(),"public","qa");
await mkdir(dir,{recursive:true});
await writeFile(join(dir,"cpf-latest.json"),JSON.stringify(salida,null,2)+"\n","utf8");
process.stdout.write("\nCPF "+(total.porcentaje===null?"N/D":total.porcentaje.toFixed(1)+"%")+" · "+total.aprobados+"/"+total.ejecutados+" ejecutados aprobados\n");
if(total.fallidos)process.exitCode=1;
