import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import UbicacionFoto from "./UbicacionFoto";
import { puedeRevisarFoto, puedeHabilitarCorreccion, puedeFinalizarFotos } from "../lib/validacionesOperativas";
import "./GestionFotosDinamicas.css";

const BUCKET = "evidencias-dinamicas";

function MiniaturaRevision({ ruta }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let vivo = true;
    supabase.storage.from(BUCKET).createSignedUrl(ruta, 900).then(({ data, error }) => {
      if (vivo) setUrl(error ? "" : (data?.signedUrl || ""));
    });
    return () => { vivo = false; };
  }, [ruta]);
  return url ? <a href={url} target="_blank" rel="noreferrer"><img className="ft25c-review-img" src={url} alt="Evidencia del técnico" /></a> : <p>Miniatura no disponible</p>;
}

export default function RevisionFotosDinamicas({ trabajo }) {
  const [fotos, setFotos] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [envio, setEnvio] = useState(null);
  const [cierre, setCierre] = useState(null);
  const [versionChecklist, setVersionChecklist] = useState(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState("");
  const [cargando, setCargando] = useState(true);
  const cargar = useCallback(async () => {
    if (!trabajo?.id) return;
    setCargando(true);
    const [resFotos, resEnvio, resHistorial, resCierre, resVersion] = await Promise.all([
      supabase.from("ft_evidencias_fotos").select("id,requisito_id,numero_foto,estado,miniatura_url,observacion,fecha_captura,direccion_gps,precision_gps,latitud,longitud").eq("trabajo_id", trabajo.id).order("numero_foto"),
      supabase.from("ft_envios_revision").select("id,estado,enviado_en,revisado_en").eq("trabajo_id", trabajo.id).maybeSingle(),
      supabase.from("ft_fotos_historial").select("id,foto_id,registro_anterior,corregido_en").eq("trabajo_id",trabajo.id).order("corregido_en",{ascending:false}),
      supabase.from("ft_cierres_trabajo").select("id,estado,cerrado_en,cerrado_por,total_fotos_aprobadas,total_requisitos_obligatorios").eq("trabajo_id", trabajo.id).maybeSingle(),
      supabase.from("ft_checklist_versiones").select("id,version,contenido").eq("id", trabajo.checklist_version_id).maybeSingle(),
    ]);
    setError(resFotos.error?.message || resEnvio.error?.message || resHistorial.error?.message || resCierre.error?.message || resVersion.error?.message || (!resVersion.data ? "No se encontró la versión publicada del checklist." : ""));
    if (!resFotos.error) setFotos(resFotos.data || []);
    if (!resEnvio.error) setEnvio(resEnvio.data);
    if (!resHistorial.error) setHistorial(resHistorial.data || []);
    if (!resCierre.error) setCierre(resCierre.data);
    if (!resVersion.error) setVersionChecklist(resVersion.data);
    setCargando(false);
  }, [trabajo?.id]);
  useEffect(() => { void cargar(); }, [cargar]);

  // El número de fotografía puede repetirse: la identifica la pareja requisito + número.
  const requisitosPorId = useMemo(() => {
    const indices = new Map();
    for (const etapa of versionChecklist?.contenido?.etapas || []) {
      for (const requisito of etapa.requisitos || []) {
        indices.set(String(requisito.id), {
          etapa: etapa.nombre,
          titulo: requisito.titulo,
        });
      }
    }
    return indices;
  }, [versionChecklist]);

  const etiquetaFoto = (requisitoId, numeroFoto) => {
    const requisito = requisitosPorId.get(String(requisitoId));
    if (!requisito) return `Requisito no encontrado · Foto ${numeroFoto}`;
    return `${requisito.etapa} · ${requisito.titulo} · Foto ${numeroFoto}`;
  };
  async function revisar(foto, estado) {
    const observacion = estado === "observada" ? window.prompt("Indica qué debe corregir el técnico:") : null;
    if (estado === "observada" && !observacion?.trim()) return;
    setOcupado(foto.id); setError(""); setAviso("");
    const { error: e } = await supabase.rpc("ft_revisar_foto_dinamica", {
      p_foto_id: foto.id, p_estado: estado, p_observacion: observacion?.trim() || null,
    });
    if (e) setError(e.message);
    else { setAviso(`${etiquetaFoto(foto.requisito_id, foto.numero_foto)}: ${estado}.`); await cargar(); }
    setOcupado("");
  }
  async function habilitarCorreccion() {
    if (!window.confirm("¿Habilitar al técnico la corrección de las fotos observadas?")) return;
    setError(""); setAviso(""); setOcupado("correccion");
    const { error: e } = await supabase.rpc("ft_habilitar_correccion", { p_trabajo_id: trabajo.id });
    if (e) setError(e.message); else { setAviso("Corrección habilitada para el técnico."); await cargar(); }
    setOcupado("");
  }
  const todasAprobadas = puedeFinalizarFotos(envio?.estado, fotos);
  async function finalizar() {
    if (!window.confirm("¿Finalizar definitivamente este trabajo? El cierre bloqueará cambios posteriores en las fotografías y los envíos.")) return;
    setError(""); setAviso(""); setOcupado("cierre");
    const { error: e } = await supabase.rpc("ft_finalizar_trabajo", { p_trabajo_id: trabajo.id });
    if (e) setError(e.message); else { setAviso("Trabajo finalizado y registrado en Supabase."); await cargar(); }
    setOcupado("");
  }
  return <section className="ft25c ft25c-supervisor">
    <h3>Fotografías del checklist dinámico</h3>
    {!cargando && <p><strong>{fotos.length}</strong> fotos · {fotos.filter(f => f.estado === "aprobada").length} aprobadas · {fotos.filter(f => f.estado === "observada").length} observadas · {fotos.filter(f => f.estado === "pendiente_revision").length} pendientes</p>}
    {cargando && <p>Cargando revisión…</p>}
    {error && <p className="ft25c-error" role="alert">⚠ {error}</p>}
    {aviso && <p className="ft25c-aviso">✓ {aviso}</p>}
    {!cargando && !envio && <p>El técnico aún no ha enviado este trabajo a revisión. Fotos cargadas: {fotos.length}.</p>}
    {envio && <p><strong>Enviado:</strong> {new Date(envio.enviado_en).toLocaleString("es-PE")} · {envio.estado}</p>}
    {cierre ? <div className="ft25c-requisito"><strong>✓ Trabajo finalizado</strong><p>Fecha: {new Date(cierre.cerrado_en).toLocaleString("es-PE")}</p><p>Fotos aprobadas al cierre: {cierre.total_fotos_aprobadas}. Requisitos obligatorios: {cierre.total_requisitos_obligatorios}.</p><small>El cierre es definitivo y el registro de evidencias está bloqueado.</small></div> : envio?.estado === "revisado" && todasAprobadas ? <div className="ft25c-requisito"><strong>Listo para finalizar</strong><p>Las fotografías cargadas están aprobadas. Supabase verificará además los mínimos exigidos en la versión publicada.</p><button type="button" className="ft25c-enviar" disabled={!!ocupado} onClick={finalizar}>Finalizar trabajo</button></div> : null}
    {!cierre && puedeHabilitarCorreccion(envio?.estado, fotos) && <button type="button"
      className="ft25c-enviar" disabled={!!ocupado} onClick={habilitarCorreccion}>Habilitar correcciones</button>}
    {envio?.estado === "correccion" && <p>El técnico puede corregir las fotos observadas y reenviarlas.</p>}
    {historial.length > 0 && <details className="ft25c-requisito"><summary>Historial de correcciones ({historial.length})</summary>
      {historial.map(h=><article key={h.id} className="ft25c-requisito">
        <b>{etiquetaFoto(h.registro_anterior?.requisito_id, h.registro_anterior?.numero_foto)} · versión anterior</b>
        <p>Corregida: {new Date(h.corregido_en).toLocaleString("es-PE")}</p>
        <p>Observación anterior: {h.registro_anterior?.observacion || "Sin observación"}</p>
        {h.registro_anterior?.miniatura_url && <MiniaturaRevision ruta={h.registro_anterior.miniatura_url}/>}
      </article>)}
    </details>}
    {fotos.map(f => <article className="ft25c-requisito" key={f.id}>
      <strong>{etiquetaFoto(f.requisito_id, f.numero_foto)}</strong> <small>({f.estado.replaceAll("_", " ")})</small>
      <MiniaturaRevision ruta={f.miniatura_url}/>
      <p>Capturada: {new Date(f.fecha_captura).toLocaleString("es-PE")}</p>
      <UbicacionFoto foto={f} />
      {f.observacion && <p>Observación: {f.observacion}</p>}
      {puedeRevisarFoto(envio?.estado, f.estado) && <div className="ft25c-actions">
        <button type="button" disabled={!!ocupado} onClick={() => revisar(f, "aprobada")}>✓ Aprobar</button>
        <button type="button" disabled={!!ocupado} onClick={() => revisar(f, "observada")}>⚠ Observar</button>
      </div>}
    </article>)}
  </section>;
}
