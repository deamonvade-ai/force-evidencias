/**
 * Batería CPF: assertions contra funciones importadas desde src/lib.
 * Ningún resultado se marca aprobado sin ejecutar su comprobación.
 */
import assert from "node:assert/strict";
import { limpiarCargaFallida } from "../src/lib/recuperacionStorage.js";
import {
  dimensionesValidas, brilloValido, evaluarChecklist, puedeRevisarFoto,
  puedeHabilitarCorreccion, puedeCorregirFoto, puedeFinalizarFotos,
  calcularKpisPrimerCiclo, calcularCpf
} from "../src/lib/validacionesOperativas.js";

const contenido = { etapas: [{ requisitos: [
  { id: "req-a", obligatorio: true, min_fotos: 3 },
  { id: "req-b", obligatorio: true, min_fotos: 1 },
  { id: "req-c", obligatorio: false, min_fotos: 1 },
] }] };
const fotos = [{ requisito_id: "req-a" },{ requisito_id: "req-a" },{ requisito_id: "req-a" },{ requisito_id: "req-b" }];
const caso = (id, grupo, nombre, probar) => ({ id, grupo, nombre, probar });

export const casos = [
  caso("CPF-001","Fotografías","Acepta imagen horizontal 800×600",() => assert.equal(dimensionesValidas(800,600),true)),
  caso("CPF-002","Fotografías","Acepta imagen vertical 600×800",() => assert.equal(dimensionesValidas(600,800),true)),
  caso("CPF-003","Fotografías","Rechaza fotografía inferior al mínimo",() => assert.equal(dimensionesValidas(799,600),false)),
  caso("CPF-004","Fotografías","Rechaza proporción sin dimensión menor válida",() => assert.equal(dimensionesValidas(1920,500),false)),
  caso("CPF-005","Fotografías","Rechaza dimensiones no numéricas",() => assert.equal(dimensionesValidas(NaN,800),false)),
  caso("CPF-006","Fotografías","Acepta brillo dentro de límites",() => assert.equal(brilloValido(120),true)),
  caso("CPF-007","Fotografías","Rechaza foto demasiado oscura",() => assert.equal(brilloValido(34),false)),
  caso("CPF-008","Fotografías","Rechaza foto excesivamente iluminada",() => assert.equal(brilloValido(231),false)),
  caso("CPF-009","Checklist","Checklist completo con mínimos satisfechos",() => assert.deepEqual(evaluarChecklist(contenido,fotos),{requisitosObligatorios:2,requisitosCubiertos:2,completo:true})),
  caso("CPF-010","Checklist","Checklist incompleto impide enviar",() => assert.equal(evaluarChecklist(contenido,fotos.slice(0,2)).completo,false)),
  caso("CPF-011","Checklist","Fotos opcionales no condicionan completitud",() => assert.equal(evaluarChecklist(contenido,fotos).completo,true)),
  caso("CPF-012","Checklist","Mínimo obligatorio de cero se interpreta como uno",() => assert.equal(evaluarChecklist({etapas:[{requisitos:[{id:"x",obligatorio:true,min_fotos:0}]}]},[]).completo,false)),
  caso("CPF-013","Revisión","Solo revisa fotos pendientes con envío activo",() => assert.equal(puedeRevisarFoto("enviado","pendiente_revision"),true)),
  caso("CPF-014","Revisión","Bloquea revisar fotos ya aprobadas",() => assert.equal(puedeRevisarFoto("enviado","aprobada"),false)),
  caso("CPF-015","Revisión","Bloquea revisar un trabajo sin enviar",() => assert.equal(puedeRevisarFoto("borrador","pendiente_revision"),false)),
  caso("CPF-016","Corrección","Habilita corrección solo si fue observada",() => assert.equal(puedeHabilitarCorreccion("revisado",[{estado:"observada"}]),true)),
  caso("CPF-017","Corrección","No habilita corrección sin observaciones",() => assert.equal(puedeHabilitarCorreccion("revisado",[{estado:"aprobada"}]),false)),
  caso("CPF-018","Corrección","Solo sustituye una foto observada en estado corrección",() => assert.equal(puedeCorregirFoto("correccion","observada"),true)),
  caso("CPF-019","Corrección","No sustituye foto ya aprobada",() => assert.equal(puedeCorregirFoto("correccion","aprobada"),false)),
  caso("CPF-020","Cierre","Permite cierre cuando todas las fotos están aprobadas",() => assert.equal(puedeFinalizarFotos("revisado",[{estado:"aprobada"},{estado:"aprobada"}]),true)),
  caso("CPF-021","Cierre","Impide cierre con alguna foto observada",() => assert.equal(puedeFinalizarFotos("revisado",[{estado:"aprobada"},{estado:"observada"}]),false)),
  caso("CPF-022","Cierre","Impide cierre sin fotos",() => assert.equal(puedeFinalizarFotos("revisado",[]),false)),
  caso("CPF-023","KPI","Calcula primer ciclo sin confundir aprobación final",() => {
    const r=calcularKpisPrimerCiclo([
      {requisitos_obligatorios:1,requisitos_cubiertos:1,primer_envio_en:"2026-01-01T10:00:00Z",primera_revision_en:"2026-01-01T11:00:00Z",fotos_revisadas_primera_revision:3,fotos_aprobadas_primera_revision:3,fotos_observadas_primera_revision:0},
      {requisitos_obligatorios:1,requisitos_cubiertos:1,primer_envio_en:"2026-01-01T10:00:00Z",primera_revision_en:"2026-01-01T13:00:00Z",fotos_revisadas_primera_revision:3,fotos_aprobadas_primera_revision:2,fotos_observadas_primera_revision:1}
    ]);
    assert.equal(r.pce,100);
    assert.equal(r.tpr,2);
    assert.ok(Math.abs(r.pev-83.3333333)<0.001);
    assert.equal(r.ptsr,50);
  }),
  caso("CPF-024","KPI","No calcula resultados sin datos válidos",() => {
    const r=calcularKpisPrimerCiclo([]);
    assert.equal(r.pce,null);assert.equal(r.tpr,null);assert.equal(r.pev,null);assert.equal(r.ptsr,null);
  }),
  caso("CPF-025","CPF","Calcula aprobados entre casos ejecutados",() => {
    assert.deepEqual(calcularCpf([{estado:"aprobado"},{estado:"fallido"},{estado:"pendiente"}]),
      {aprobados:1,ejecutados:2,fallidos:1,porcentaje:50});
  }),
  caso("CPF-026","CPF","No inventa CPF sin casos ejecutados",() => assert.equal(calcularCpf([]).porcentaje,null)),
  caso("CPF-027","Storage","Limpia solo ruta temporal válida tras error de registro",async () => {
    const ruta="11111111-1111-4111-8111-111111111111/123/22222222-2222-4222-8222-222222222222/33333333-3333-4333-8333-333333333333.jpg";
    let removida="";
    const storage={remove:async paths=>{removida=paths[0];return {data:[{name:ruta}],error:null};}};
    assert.equal(await limpiarCargaFallida(storage,ruta),true);
    assert.equal(removida,ruta);
  }),
  caso("CPF-028","Storage","No borra rutas arbitrarias, ni formato distinto de JPEG",async () => {
    let invocaciones=0;
    const storage={remove:async()=>{invocaciones++;return {data:[],error:null};}};
    assert.equal(await limpiarCargaFallida(storage,"../../evidencias/important.jpg"),false);
    assert.equal(await limpiarCargaFallida(storage,"public/imagen.webp"),false);
    assert.equal(await limpiarCargaFallida(storage,null),false);
    assert.equal(invocaciones,0);
  }),
  caso("CPF-029","Storage","No confirma limpieza cuando Storage rechaza eliminar",async () => {
    const ruta="11111111-1111-4111-8111-111111111111/123/22222222-2222-4222-8222-222222222222/33333333-3333-4333-8333-333333333333.jpg";
    assert.equal(await limpiarCargaFallida({remove:async()=>({data:null,error:{message:"not permitted"}})},ruta),false);
  }),
  caso("CPF-030","Storage","No confunde eliminación vacía con eliminación exitosa",async () => {
    const ruta="11111111-1111-4111-8111-111111111111/123/22222222-2222-4222-8222-222222222222/33333333-3333-4333-8333-333333333333.jpg";
    assert.equal(await limpiarCargaFallida({remove:async()=>({data:[],error:null})},ruta),false);
  }),
];
