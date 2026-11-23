import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./ReportesOperativos.css";

// Las consultas respetan RLS. Este módulo solo se monta en el panel supervisor.
// Se pagina para evitar que el límite por defecto de la API trunque los indicadores.
async function leerTabla(nombre, columnas) {
  const registros = [];
  const tamano = 500;
  for (let pagina = 0; pagina < 100; pagina += 1) {
    const { data, error } = await supabase
      .from(nombre)
      .select(columnas)
      .order("id", { ascending: true })
      .range(pagina * tamano, (pagina + 1) * tamano - 1);
    if (error) throw new Error("Error en " + nombre + ": " + error.message);
    registros.push(...(data || []));
    if (!data || data.length < tamano) return registros;
  }
  throw new Error("Se alcanzó el límite de filas para " + nombre + "; revisa la paginación.");
}

const dia = (fecha) => fecha ? new Date(fecha).toLocaleDateString("es-PE") : "—";
const porcentaje = (parte, total) => total ? Math.round((parte / total) * 100) + "%" : "0%";
const csvCampo = (valor) => {
  const texto = String(valor ?? "");
  // Evita que Excel interprete cadenas del CSV como fórmulas.
  const seguro = /^\s*[=+\-@]/.test(texto) ? "'" + texto : texto;
  return '"' + seguro.replaceAll('"', '""') + '"';
};

export default function ReportesOperativos({ onVolver }) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [consulta, setConsulta] = useState("");
  const [estado, setEstado] = useState("todos");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      const resultados = await Promise.all([
        leerTabla("trabajos", "id,codigo,estado,fecha_inicio,fecha_finalizacion,tecnico_id,tipo_proyecto_id,checklist_version_id"),
        leerTabla("ft_evidencias_fotos", "id,trabajo_id,estado"),
        leerTabla("evidencias", "id,trabajo_id,estado"),
        leerTabla("ft_envios_revision", "id,trabajo_id,estado"),
        leerTabla("ft_cierres_trabajo", "id,trabajo_id,cerrado_en"),
        leerTabla("tecnicos", "id,nombre_completo"),
        leerTabla("tipos_proyecto", "id,nombre"),
        leerTabla("ft_visitas_trabajo", "id,trabajo_id,checkin_en,checkout_en"),
      ]);
      setDatos({
        trabajos: resultados[0],
        fotos: resultados[1],
        clasicas: resultados[2],
        envios: resultados[3],
        cierres: resultados[4],
        tecnicos: resultados[5],
        tipos: resultados[6],
        visitas: resultados[7],
      });
    } catch (e) {
      setError(e.message || "No se pudieron cargar los indicadores.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { void cargar(); }, [cargar]);

  const filas = useMemo(() => {
    if (!datos) return [];
    const tecnicos = new Map(datos.tecnicos.map(t => [String(t.id), t.nombre_completo]));
    const tipos = new Map(datos.tipos.map(t => [String(t.id), t.nombre]));
    const envios = new Map(datos.envios.map(e => [String(e.trabajo_id), e.estado]));
    const cierres = new Map(datos.cierres.map(c => [String(c.trabajo_id), c.cerrado_en]));
    const fotosPorTrabajo = new Map();
    const clasicasPorTrabajo = new Map();
    const visitasPorTrabajo = new Map();

    for (const f of datos.fotos) {
      const id = String(f.trabajo_id);
      const conteo = fotosPorTrabajo.get(id) || { total: 0, aprobadas: 0, observadas: 0, pendientes: 0 };
      conteo.total += 1;
      if (f.estado === "aprobada") conteo.aprobadas += 1;
      if (f.estado === "observada") conteo.observadas += 1;
      if (f.estado === "pendiente_revision") conteo.pendientes += 1;
      fotosPorTrabajo.set(id, conteo);
    }
    for (const f of datos.clasicas) {
      const id = String(f.trabajo_id);
      clasicasPorTrabajo.set(id, (clasicasPorTrabajo.get(id) || 0) + 1);
    }
    for (const v of datos.visitas) {
      const id = String(v.trabajo_id);
      const cuenta = visitasPorTrabajo.get(id) || { visitasTotal: 0, visitasCompletadas: 0, visitasAbiertas: 0, minutosVisita: 0 };
      cuenta.visitasTotal += 1;
      if (v.checkout_en) {
        cuenta.visitasCompletadas += 1;
        const duracion = (new Date(v.checkout_en).getTime() - new Date(v.checkin_en).getTime()) / 60000;
        if (Number.isFinite(duracion) && duracion >= 0) cuenta.minutosVisita += duracion;
      } else {
        cuenta.visitasAbiertas += 1;
      }
      visitasPorTrabajo.set(id, cuenta);
    }

    return datos.trabajos.map(t => {
      const id = String(t.id);
      const cierre = cierres.get(id);
      const envio = envios.get(id) || "";
      const resumen = fotosPorTrabajo.get(id) || { total: 0, aprobadas: 0, observadas: 0, pendientes: 0 };
      const situacion = cierre ? "Finalizado" : envio === "enviado" ? "En revisión" : envio === "correccion" ? "En corrección" : envio === "revisado" ? "Revisado" : t.estado === "finalizado" ? "Finalizado" : "En proceso";
      return {
        codigo: t.codigo,
        fecha: t.fecha_inicio,
        tipo: tipos.get(String(t.tipo_proyecto_id)) || "Sin tipo",
        tecnico: tecnicos.get(String(t.tecnico_id)) || "Sin técnico",
        situacion,
        cierre: cierre || t.fecha_finalizacion || null,
        ...resumen,
        clasicas: clasicasPorTrabajo.get(id) || 0,
        ...(visitasPorTrabajo.get(id) || { visitasTotal: 0, visitasCompletadas: 0, visitasAbiertas: 0, minutosVisita: 0 }),
      };
    }).sort((a, b) => String(b.fecha || "").localeCompare(String(a.fecha || "")));
  }, [datos]);

  const visibles = useMemo(() => filas.filter(f => {
    const texto = (f.codigo + " " + f.tecnico + " " + f.tipo).toLowerCase();
    const fecha = f.fecha ? f.fecha.slice(0, 10) : "";
    return texto.includes(consulta.trim().toLowerCase())
      && (estado === "todos" || estado === f.situacion)
      && (!desde || (fecha && fecha >= desde))
      && (!hasta || (fecha && fecha <= hasta));
  }), [filas, consulta, estado, desde, hasta]);

  const resumen = useMemo(() => ({
    trabajos: visibles.length,
    finalizados: visibles.filter(f => f.situacion === "Finalizado").length,
    revision: visibles.filter(f => f.situacion === "En revisión").length,
    correccion: visibles.filter(f => f.situacion === "En corrección").length,
    revisados: visibles.filter(f => f.situacion === "Revisado").length,
    fotos: visibles.reduce((n, f) => n + f.total, 0),
    aprobadas: visibles.reduce((n, f) => n + f.aprobadas, 0),
    observadas: visibles.reduce((n, f) => n + f.observadas, 0),
    clasicas: visibles.reduce((n, f) => n + f.clasicas, 0),
    visitas: visibles.reduce((n, f) => n + f.visitasTotal, 0),
    visitasCompletadas: visibles.reduce((n, f) => n + f.visitasCompletadas, 0),
    visitasAbiertas: visibles.reduce((n, f) => n + f.visitasAbiertas, 0),
  }), [visibles]);

  const exportar = () => {
    if (!visibles.length) return;
    const cabecera = ["Código", "Inicio", "Tipo de proyecto", "Técnico", "Estado", "Fecha de cierre", "Fotos dinámicas", "Aprobadas", "Observadas", "Pendientes", "Evidencias clásicas", "Visitas GPS", "Visitas completas", "Visitas abiertas", "Segundos de visitas completas"];
    const filasCsv = visibles.map(f => [
      f.codigo, dia(f.fecha), f.tipo, f.tecnico, f.situacion, dia(f.cierre),
      f.total, f.aprobadas, f.observadas, f.pendientes, f.clasicas,
      f.visitasTotal, f.visitasCompletadas, f.visitasAbiertas, Math.round(f.minutosVisita * 60),
    ]);
    const contenido = "\uFEFF" + [cabecera, ...filasCsv].map(fila => fila.map(csvCampo).join(";")).join("\r\n");
    const blob = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const hoy = new Date();
    const fechaLocal = [
      hoy.getFullYear(),
      String(hoy.getMonth() + 1).padStart(2, "0"),
      String(hoy.getDate()).padStart(2, "0"),
    ].join("-");
    link.download = "force_evidencias_reporte_" + fechaLocal + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return <section className="ro" aria-label="Reportes operativos">
    <button type="button" className="catalogo-volver" onClick={onVolver}>← Volver a Administración</button>
    <div className="ro-heading">
      <div><h2>Indicadores y reportes operativos</h2><p>Resumen de trabajos, evidencias y visitas GPS registradas en Force Evidencias.</p></div>
      <button type="button" disabled={cargando} onClick={() => void cargar()}>{cargando ? "Actualizando…" : "Actualizar"}</button>
    </div>
    {error && <p className="catalogo-error" role="alert">⚠ {error}</p>}
    <div className="ro-filtros">
      <label>Buscar trabajo, técnico o proyecto<input type="search" value={consulta} onChange={e => setConsulta(e.target.value)} placeholder="Código, técnico, tipo…" /></label>
      <label>Estado<select value={estado} onChange={e => setEstado(e.target.value)}>
        <option value="todos">Todos</option>
        <option>En proceso</option><option>En revisión</option><option>Revisado</option>
        <option>En corrección</option><option>Finalizado</option>
      </select></label>
      <label>Desde<input type="date" value={desde} onChange={e => setDesde(e.target.value)} /></label>
      <label>Hasta<input type="date" min={desde || undefined} value={hasta} onChange={e => setHasta(e.target.value)} /></label>
    </div>
    <div className="ro-tarjetas">
      <article><span>Trabajos</span><strong>{resumen.trabajos}</strong><small>En el filtro actual</small></article>
      <article><span>Finalizados</span><strong>{resumen.finalizados}</strong><small>{porcentaje(resumen.finalizados, resumen.trabajos)} de trabajos</small></article>
      <article><span>En revisión</span><strong>{resumen.revision}</strong><small>Pendientes de validación</small></article>
      <article><span>En corrección</span><strong>{resumen.correccion}</strong><small>Con observaciones por corregir</small></article>
      <article><span>Fotos dinámicas</span><strong>{resumen.fotos}</strong><small>{resumen.aprobadas} aprobadas · {resumen.observadas} observadas</small></article>
      <article><span>Evidencias clásicas</span><strong>{resumen.clasicas}</strong><small>POWER ON, contadas por separado</small></article>
      <article><span>Visitas GPS</span><strong>{resumen.visitas}</strong><small>{resumen.visitasCompletadas} completadas</small></article>
      <article><span>Visitas abiertas</span><strong>{resumen.visitasAbiertas}</strong><small>Entradas sin salida registrada</small></article>
    </div>
    <div className="ro-acciones">
      <p>Se muestran <strong>{visibles.length}</strong> trabajos. La aprobación corresponde solo a fotografías dinámicas.</p>
      <button type="button" disabled={!visibles.length || cargando} onClick={exportar}>Exportar CSV</button>
    </div>
    <div className="ro-tabla-scroll">
      <table className="ro-tabla">
        <thead><tr><th>Trabajo</th><th>Proyecto</th><th>Técnico</th><th>Inicio</th><th>Estado</th><th>Fotos dinámicas</th><th>Clásicas</th><th>Visitas GPS</th><th>Cierre</th></tr></thead>
        <tbody>
          {visibles.map(f => <tr key={f.codigo}>
            <td><strong>{f.codigo}</strong></td><td>{f.tipo}</td><td>{f.tecnico}</td><td>{dia(f.fecha)}</td>
            <td>{f.situacion}</td><td>{f.total} ({f.aprobadas} aprobadas)</td><td>{f.clasicas}</td><td>{f.visitasTotal} ({f.visitasCompletadas} completas)</td><td>{dia(f.cierre)}</td>
          </tr>)}
          {!visibles.length && <tr><td colSpan={9}>{cargando ? "Cargando datos…" : "No hay trabajos para los filtros seleccionados."}</td></tr>}
        </tbody>
      </table>
    </div>
    <p className="ro-nota">Los indicadores corresponden a registros existentes en Supabase. Las visitas se agrupan por trabajo y se filtran según la fecha de inicio del trabajo; no se verifican contra una geocerca. El CSV incluye conteos y duración, pero no coordenadas personales.</p>
  </section>;
}
