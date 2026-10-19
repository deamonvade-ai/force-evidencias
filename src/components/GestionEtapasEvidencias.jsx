import { useCallback, useEffect, useMemo, useState } from "react";
import FotoReferencia from "./FotoReferencia";
import { supabase } from "../lib/supabaseClient";
import "./GestionEtapasEvidencias.css";

const nuevoId = () => crypto.randomUUID();
const limpio = (s) => String(s ?? "").trim();
const nuevaEtapa = () => ({ id: nuevoId(), nombre: "", descripcion: "", requisitos: [] });
const nuevoRequisito = () => ({ id: nuevoId(), titulo: "", instrucciones: "", min_fotos: 1, max_fotos: 1, obligatorio: true });
const mover = (lista, i, delta) => {
  const j = i + delta;
  if (j < 0 || j >= lista.length) return lista;
  const resultado = [...lista];
  [resultado[i], resultado[j]] = [resultado[j], resultado[i]];
  return resultado;
};

export default function GestionEtapasEvidencias({ onVolver }) {
  const [tipos, setTipos] = useState([]);
  const [tipoId, setTipoId] = useState("");
  const [borrador, setBorrador] = useState(null);
  const [etapas, setEtapas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [modificado, setModificado] = useState(false);
  const [vistaPrevia, setVistaPrevia] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [versiones, setVersiones] = useState([]);
  const [subiendoFotoId, setSubiendoFotoId] = useState(null);

  const cargarVersiones = useCallback(async (id) => {
    if (!id) { setVersiones([]); return; }
    const { data, error: e } = await supabase.from("ft_checklist_versiones")
      .select("id,version,revision_origen,publicado_en")
      .eq("tipo_proyecto_id", id).order("version", { ascending: false });
    if (e) setError(`No se pudieron cargar versiones: ${e.message}`);
    else setVersiones(data ?? []);
  }, []);

  const cargarTipos = useCallback(async () => {
    setCargando(true);
    const { data, error: e } = await supabase.from("tipos_proyecto")
      .select("id,nombre,codigo,activo").order("nombre");
    if (e) setError(e.message);
    else setTipos(data ?? []);
    setCargando(false);
  }, []);
  useEffect(() => { void cargarTipos(); }, [cargarTipos]);

  useEffect(() => {
    if (!tipoId) { setEtapas([]); setBorrador(null); setVersiones([]); return; }
    void cargarVersiones(tipoId);
    let vigente = true;
    (async () => {
      setCargando(true); setError(""); setAviso(""); setModificado(false); setVistaPrevia(false);
      const { data, error: e } = await supabase.from("ft_checklist_borradores")
        .select("id,contenido,revision,actualizado_en")
        .eq("tipo_proyecto_id", tipoId).maybeSingle();
      if (!vigente) return;
      if (e) setError(`No se pudo consultar el borrador: ${e.message}`);
      else { setBorrador(data); setEtapas(Array.isArray(data?.contenido?.etapas) ? data.contenido.etapas : []); }
      setCargando(false);
    })();
    return () => { vigente = false; };
  }, [tipoId, cargarVersiones]);

  const editar = (transformar) => { setEtapas(prev => transformar(prev)); setModificado(true); setAviso(""); };
  const editarEtapa = (id, patch) => editar(prev => prev.map(x => x.id === id ? { ...x, ...patch } : x));
  const editarRequisito = (etapaId, requisitoId, patch) => editar(prev => prev.map(e => e.id === etapaId
    ? { ...e, requisitos: e.requisitos.map(r => r.id === requisitoId ? { ...r, ...patch } : r) } : e));

  // Las fotos se suben al bucket privado. La ruta solo forma parte del checklist
  // cuando el supervisor guarda el borrador con el botón habitual.
  const subirFotoReferencia = async (etapaId, requisitoId, archivo) => {
    if (!archivo || !tipoId || subiendoFotoId) return;
    const formatos = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
    const extension = formatos[archivo.type];
    if (!extension) { setError("Usa JPG, PNG o WebP."); return; }
    if (archivo.size > 5 * 1024 * 1024) { setError("La imagen debe pesar como máximo 5 MB."); return; }
    if (archivo.size === 0) { setError("La imagen está vacía."); return; }
    setError(""); setAviso(""); setSubiendoFotoId(requisitoId);
    try {
      const { data: identidad, error: errorAuth } = await supabase.auth.getUser();
      if (errorAuth || !identidad?.user) throw new Error("Inicia sesión nuevamente.");
      const ruta = `${identidad.user.id}/${tipoId}/${requisitoId}/${crypto.randomUUID()}.${extension}`;
      const { error: errorStorage } = await supabase.storage.from("referencias-evidencias")
        .upload(ruta, archivo, { contentType: archivo.type, upsert: false, cacheControl: "3600" });
      if (errorStorage) throw errorStorage;
      editarRequisito(etapaId, requisitoId, { referencia_imagen: ruta });
      setAviso("Imagen subida. Pulsa «Guardar borrador» para conservar la referencia en el checklist.");
    } catch (e) { setError(`No se pudo subir la referencia: ${e.message}`); }
    finally { setSubiendoFotoId(null); }
  };

  const quitarFotoReferencia = (etapaId, requisitoId) => {
    if (!window.confirm("¿Quitar la referencia del borrador? La imagen dejará de aparecer al guardar; el archivo almacenado no se borra automáticamente.")) return;
    editarRequisito(etapaId, requisitoId, { referencia_imagen: null });
  };

  const total = useMemo(() => etapas.reduce((n, e) => n + e.requisitos.length, 0), [etapas]);
  const validar = () => {
    if (etapas.length > 100) return "Máximo 100 etapas por plantilla.";
    const ids = new Set();
    for (const e of etapas) {
      if (!limpio(e.nombre)) return "Todas las etapas deben tener nombre.";
      if (limpio(e.nombre).length > 140) return "Nombre de etapa demasiado largo.";
      if (!Array.isArray(e.requisitos) || e.requisitos.length > 150) return "Máximo 150 requisitos por etapa.";
      if (ids.has(e.id)) return "Hay identificadores repetidos.";
      ids.add(e.id);
      for (const r of e.requisitos) {
        if (!limpio(r.titulo)) return "Todos los requisitos necesitan título.";
        if (limpio(r.titulo).length > 180) return "Título de requisito demasiado largo.";
        if (!Number.isInteger(Number(r.min_fotos)) || !Number.isInteger(Number(r.max_fotos)) ||
            Number(r.min_fotos) < 0 || Number(r.max_fotos) < 1 || Number(r.max_fotos) > 20 ||
            Number(r.min_fotos) > Number(r.max_fotos)) return "Revisa los límites de fotos (0–20, mínimo ≤ máximo).";
        if (ids.has(r.id)) return "Hay identificadores repetidos.";
        ids.add(r.id);
      }
    }
    return "";
  };

  const guardar = async () => {
    if (!tipoId || guardando) return;
    const errorValidacion = validar();
    if (errorValidacion) { setError(errorValidacion); return; }
    setGuardando(true); setError(""); setAviso("");
    try {
      const { data: usuario, error: eUsuario } = await supabase.auth.getUser();
      if (eUsuario || !usuario.user) throw new Error("Debes iniciar sesión nuevamente.");
      const contenido = { etapas: etapas.map(e => ({ ...e, nombre: limpio(e.nombre), descripcion: limpio(e.descripcion), requisitos: e.requisitos.map(r => ({
        ...r, titulo: limpio(r.titulo), instrucciones: limpio(r.instrucciones), min_fotos: Number(r.min_fotos), max_fotos: Number(r.max_fotos)
      })) })) };
      // Actualización optimista: si otra persona modificó el borrador, no lo pisamos.
      let respuesta;
      if (borrador?.id) {
        respuesta = await supabase.from("ft_checklist_borradores")
          .update({ contenido, revision: borrador.revision + 1, actualizado_en: new Date().toISOString(), actualizado_por: usuario.user.id })
          .eq("id", borrador.id).eq("revision", borrador.revision)
          .select("id,contenido,revision,actualizado_en").maybeSingle();
        if (!respuesta.error && !respuesta.data) throw new Error("Este borrador cambió desde otra sesión. Actualiza la página antes de guardar.");
      } else {
        respuesta = await supabase.from("ft_checklist_borradores")
          .insert({ tipo_proyecto_id: tipoId, contenido, actualizado_por: usuario.user.id })
          .select("id,contenido,revision,actualizado_en").single();
      }
      if (respuesta.error) throw respuesta.error;
      setBorrador(respuesta.data); setModificado(false);
      setAviso("Borrador guardado en Supabase. NO está publicado ni afecta a los técnicos.");
    } catch (e) { setError(`No se guardó: ${e.message}`); }
    finally { setGuardando(false); }
  };

  const publicar = async () => {
    if (!tipoId || !borrador?.id || modificado || guardando || publicando || subiendoFotoId) return;
    const validacion = validar();
    if (validacion) { setError(validacion); return; }
    if (total < 1) { setError("Agrega al menos un requisito antes de publicar."); return; }
    if (!window.confirm("¿Publicar una versión INMUTABLE de este borrador? Los trabajos existentes NO cambiarán; la asignación a técnicos se habilitará en la siguiente integración.")) return;
    setPublicando(true); setError(""); setAviso("");
    try {
      const { data, error: e } = await supabase.rpc("ft_publicar_checklist", {
        p_tipo_proyecto_id: Number(tipoId),
        p_revision_esperada: borrador.revision,
      });
      if (e) throw e;
      const v = data?.[0];
      setAviso(`Versión ${v?.numero_version ?? "nueva"} publicada como instantánea. Los trabajos existentes no se modificaron.`);
      await cargarVersiones(tipoId);
    } catch (e) { setError(`No se pudo publicar: ${e.message}`); }
    finally { setPublicando(false); }
  };

  return <section className="p23" aria-label="Editor de etapas y requisitos">
    <button type="button" className="p23-link" onClick={() => {
      if (subiendoFotoId) return;
      if (!modificado || window.confirm("Tienes cambios sin guardar. ¿Salir?")) onVolver();
    }}>← Volver a Administración</button>
    <h2>Etapas y evidencias</h2>
    <p>Diseña requisitos fotográficos por tipo de proyecto. Los cambios se guardan como <strong>borradores</strong>; todavía no modifican los trabajos asignados.</p>
    <label className="p23-label">Tipo de proyecto
      <select value={tipoId} onChange={e => {
        if (!subiendoFotoId && (!modificado || window.confirm("¿Descartar cambios sin guardar y cambiar de proyecto?"))) setTipoId(e.target.value);
      }}><option value="">Selecciona un tipo de proyecto…</option>
        {tipos.filter(t => t.activo || t.id === tipoId).map(t => <option value={t.id} key={t.id}>{t.nombre} ({t.codigo ?? "sin código"})</option>)}
      </select>
    </label>
    {error && <p className="p23-error" role="alert">⚠ {error}</p>}
    {aviso && <p className="p23-ok" role="status">✓ {aviso}</p>}
    {cargando && <p>Cargando…</p>}
    {!cargando && tipoId && <>
      <div className="p23-barra"><span>{etapas.length} etapas · {total} requisitos · {modificado ? "Sin guardar" : "Borrador guardado o vacío"}</span>
        <button type="button" onClick={() => setVistaPrevia(v => !v)}>{vistaPrevia ? "Editar" : "Vista previa"}</button>
      </div>
      {!vistaPrevia ? <>
        {etapas.map((etapa, i) => <article className="p23-etapa" key={etapa.id}>
          <div className="p23-fila"><strong>Etapa {i+1}</strong>
            <button type="button" disabled={i===0} onClick={() => editar(prev => mover(prev,i,-1))}>↑</button>
            <button type="button" disabled={i===etapas.length-1} onClick={() => editar(prev => mover(prev,i,1))}>↓</button>
            <button type="button" onClick={() => { if (window.confirm("¿Eliminar esta etapa del borrador y sus requisitos?")) editar(prev => prev.filter(e => e.id!==etapa.id)); }}>Eliminar</button>
          </div>
          <label className="p23-label">Nombre de la etapa<input maxLength={140} value={etapa.nombre} onChange={e => editarEtapa(etapa.id,{nombre:e.target.value})}/></label>
          <label className="p23-label">Descripción opcional<textarea maxLength={1500} rows={2} value={etapa.descripcion ?? ""} onChange={e=>editarEtapa(etapa.id,{descripcion:e.target.value})}/></label>
          {etapa.requisitos.map((req,j)=><div className="p23-requisito" key={req.id}>
            <div className="p23-fila"><strong>📷 Requisito {j+1}</strong>
              <button type="button" disabled={j===0} onClick={()=>editar(prev=>prev.map(e=>e.id===etapa.id?{...e,requisitos:mover(e.requisitos,j,-1)}:e))}>↑</button>
              <button type="button" disabled={j===etapa.requisitos.length-1} onClick={()=>editar(prev=>prev.map(e=>e.id===etapa.id?{...e,requisitos:mover(e.requisitos,j,1)}:e))}>↓</button>
              <button type="button" onClick={()=>editar(prev=>prev.map(e=>e.id===etapa.id?{...e,requisitos:e.requisitos.filter(r=>r.id!==req.id)}:e))}>Quitar</button>
            </div>
            <label className="p23-label">Título<input maxLength={180} value={req.titulo} onChange={ev=>editarRequisito(etapa.id,req.id,{titulo:ev.target.value})}/></label>
            <label className="p23-label">Instrucciones<textarea maxLength={2500} rows={2} value={req.instrucciones} onChange={ev=>editarRequisito(etapa.id,req.id,{instrucciones:ev.target.value})}/></label>
            <FotoReferencia ruta={req.referencia_imagen} requisitoId={req.id}
              subiendo={subiendoFotoId === req.id}
              bloqueado={Boolean(subiendoFotoId) || guardando}
              onSubir={archivo => subirFotoReferencia(etapa.id, req.id, archivo)}
              onQuitar={() => quitarFotoReferencia(etapa.id, req.id)} />
            <div className="p23-fila p23-numeros"><label>Fotos mínimas<input type="number" min="0" max="20" value={req.min_fotos} onChange={ev=>editarRequisito(etapa.id,req.id,{min_fotos:ev.target.value})}/></label>
              <label>Fotos máximas<input type="number" min="1" max="20" value={req.max_fotos} onChange={ev=>editarRequisito(etapa.id,req.id,{max_fotos:ev.target.value})}/></label>
              <label className="p23-check"><input type="checkbox" checked={req.obligatorio} onChange={ev=>editarRequisito(etapa.id,req.id,{obligatorio:ev.target.checked})}/> Obligatorio</label>
            </div>
          </div>)}
          <button type="button" className="p23-alternativo" onClick={()=>editar(prev=>prev.map(e=>e.id===etapa.id?{...e,requisitos:[...e.requisitos,nuevoRequisito()]}:e))}>+ Añadir requisito fotográfico</button>
        </article>)}
        <button type="button" className="p23-alternativo" onClick={()=>editar(prev=>[...prev,nuevaEtapa()])}>+ Añadir etapa</button>
      </> : <div className="p23-etapa"><h3>Vista previa para el técnico</h3>
        {etapas.length===0 && <p>Aún no hay etapas.</p>}
        {etapas.map((e,i)=><section key={e.id}><h4>{i+1}. {e.nombre || "Etapa sin nombre"}</h4><p>{e.descripcion}</p>
          {e.requisitos.map((r,j)=><div key={r.id} className="p23-requisito"><strong>{j+1}. {r.titulo || "Requisito sin título"}</strong><p>{r.instrucciones}</p>{r.referencia_imagen && <FotoReferencia ruta={r.referencia_imagen} soloLectura />}<small>{r.min_fotos}–{r.max_fotos} foto(s) · {r.obligatorio ? "Obligatorio" : "Opcional"}</small></div>)}
        </section>)}
      </div>}
      <div className="p23-pie">
        <button type="button" className="p23-guardar" disabled={guardando || Boolean(subiendoFotoId) || !modificado} onClick={guardar}>{guardando ? "Guardando…" : "Guardar borrador"}</button>
        <button type="button" className="p23-alternativo" disabled={!borrador?.id || modificado || total === 0 || guardando || publicando || Boolean(subiendoFotoId)} onClick={publicar}>{publicando ? "Publicando…" : "Publicar nueva versión"}</button>
        <p>Solo se puede publicar un borrador guardado sin cambios pendientes. Cada publicación crea una versión inmutable. Ningún trabajo existente cambia automáticamente.</p>
        <h3>Historial de versiones publicadas</h3>
        {versiones.length === 0 ? <p>Este tipo de proyecto todavía no tiene versiones publicadas.</p> :
          <ul>{versiones.map(v => <li key={v.id}>Versión {v.version} — {new Date(v.publicado_en).toLocaleString("es-PE")} (revisión de borrador {v.revision_origen})</li>)}</ul>}
      </div>
    </>}
  </section>;
}
