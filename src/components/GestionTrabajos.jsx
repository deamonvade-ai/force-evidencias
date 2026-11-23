import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import AsignarChecklist from "./AsignarChecklist";
import "./GestionTrabajos.css";

const inicial = { codigo: "", tipo: "", area: "", zona: "", sitio: "", tecnico: "", version: "", equipo: "", ubicacion: "" };
const txt = (v) => String(v ?? "").trim();

export default function GestionTrabajos({ onVolver }) {
  const [form, setForm] = useState(inicial);
  const [areas, setAreas] = useState([]);
  const [zonas, setZonas] = useState([]);
  const [sitios, setSitios] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [versiones, setVersiones] = useState([]);
  const [trabajos, setTrabajos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const campo = (nombre, valor) => setForm((prev) => ({ ...prev, [nombre]: valor }));

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    const consultas = await Promise.all([
      supabase.from("ft_areas").select("id,nombre,activo").order("nombre"),
      supabase.from("ft_zonas").select("id,area_id,nombre,activo").order("nombre"),
      supabase.from("ft_sitios").select("id,zona_id,codigo_sitio,nombre,direccion_referencia,activo").order("nombre"),
      supabase.from("tipos_proyecto").select("id,nombre,codigo,activo").order("nombre"),
      supabase.from("tecnicos").select("id,nombre_completo,activo,usuario_id").order("nombre_completo"),
      supabase.from("ft_checklist_versiones").select("id,tipo_proyecto_id,version").order("version", { ascending: false }),
      supabase.from("trabajos").select("id,codigo,equipo,estado,tipo_proyecto_id,tecnico_id,checklist_version_id,sitio_id,tipos_proyecto(nombre),tecnicos(nombre_completo)").order("id", { ascending: false }).limit(100),
    ]);
    const fallo = consultas.find((r) => r.error);
    if (fallo) setError(`No se pudieron cargar los catálogos: ${fallo.error.message}`);
    else {
      const [a, z, s, t, te, v, tr] = consultas.map((r) => r.data ?? []);
      setAreas(a); setZonas(z); setSitios(s); setTipos(t); setTecnicos(te); setVersiones(v); setTrabajos(tr);
    }
    setCargando(false);
  }, []);
  useEffect(() => { void cargar(); }, [cargar]);

  const zonasDisponibles = useMemo(() => zonas.filter((z) => z.activo && String(z.area_id) === form.area), [zonas, form.area]);
  const sitiosDisponibles = useMemo(() => sitios.filter((s) => s.activo && String(s.zona_id) === form.zona), [sitios, form.zona]);
  const versionesDisponibles = useMemo(() => versiones.filter((v) => String(v.tipo_proyecto_id) === form.tipo), [versiones, form.tipo]);
  const trabajosVisibles = useMemo(() => trabajos.filter((t) => `${t.codigo} ${t.equipo ?? ""} ${t.tipos_proyecto?.nombre ?? ""} ${t.tecnicos?.nombre_completo ?? ""}`.toLowerCase().includes(busqueda.toLowerCase())), [trabajos, busqueda]);
  const tipoActual = tipos.find((t) => String(t.id) === form.tipo);
  const esPowerOn = txt(tipoActual?.codigo).toUpperCase() === "POWER_ON" || txt(tipoActual?.nombre).toUpperCase() === "POWER ON";
  const puedeCrear = txt(form.codigo) && form.tipo && form.tecnico && !guardando && !cargando && (form.version || esPowerOn);

  const crear = async (ev) => {
    ev.preventDefault();
    if (!puedeCrear) return;
    setGuardando(true); setError(""); setAviso("");
    const { data, error: fallo } = await supabase.rpc("ft_crear_trabajo", {
      p_codigo: txt(form.codigo), p_tipo_proyecto_id: Number(form.tipo), p_tecnico_id: Number(form.tecnico),
      p_sitio_id: form.sitio || null, p_checklist_version_id: form.version || null,
      p_equipo: txt(form.equipo) || null, p_ubicacion_referencia: txt(form.ubicacion) || null,
    });
    if (fallo) setError(`No se pudo crear el trabajo: ${fallo.message}`);
    else {
      setAviso(`Trabajo ${data?.codigo ?? txt(form.codigo)} creado correctamente.`);
      setForm(inicial);
      await cargar();
    }
    setGuardando(false);
  };

  return <section className="gt" aria-label="Gestión de trabajos">
    <button className="gt-link" type="button" onClick={onVolver}>← Volver a Administración</button>
    <h2>Crear y asignar trabajos</h2>
    <p>Crea trabajos con su técnico y checklist. También puedes asignar una versión publicada a trabajos existentes que aún no tengan evidencias.</p>
    {error && <p className="gt-error" role="alert">⚠ {error}</p>}
    {aviso && <p className="gt-ok" role="status">✓ {aviso}</p>}
    {cargando ? <p>Cargando catálogos…</p> : <>
      <form className="gt-form" onSubmit={crear}>
        <h3>Nuevo trabajo</h3>
        <label>Código del trabajo *<input maxLength={80} required value={form.codigo} onChange={(e) => campo("codigo", e.target.value)} placeholder="Ejemplo: DEMO-0002" /></label>
        <label>Tipo de proyecto *<select required value={form.tipo} onChange={(e) => setForm((p) => ({ ...p, tipo:e.target.value,version:"" }))}>
          <option value="">Seleccionar tipo</option>{tipos.filter((t) => t.activo).map((t) => <option key={t.id} value={t.id}>{t.nombre} ({t.codigo || "sin código"})</option>)}
        </select></label>
        <label>Checklist publicado {esPowerOn ? "(opcional para POWER ON clásico)" : "*"}<select value={form.version} onChange={(e) => campo("version", e.target.value)} disabled={!form.tipo} required={!esPowerOn}>
          <option value="">{esPowerOn ? "Sin versión: checklist POWER ON clásico" : "Seleccionar versión publicada"}</option>
          {versionesDisponibles.map((v) => <option key={v.id} value={v.id}>Versión {v.version}</option>)}
        </select></label>
        {form.tipo && !esPowerOn && versionesDisponibles.length === 0 && <p className="gt-note">Este tipo de proyecto todavía no tiene una versión publicada. Publícala primero desde Plantillas de evidencias.</p>}
        <label>Técnico responsable *<select required value={form.tecnico} onChange={(e) => campo("tecnico", e.target.value)}><option value="">Seleccionar técnico</option>{tecnicos.filter((t) => t.activo && t.usuario_id).map((t) => <option key={t.id} value={t.id}>{t.nombre_completo || `Técnico ${t.id}`}</option>)}</select></label>
        <div className="gt-dual"><label>Área <select value={form.area} onChange={(e) => setForm((p) => ({ ...p, area:e.target.value,zona:"",sitio:"",ubicacion:"" }))}><option value="">Sin área</option>{areas.filter((a) => a.activo).map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}</select></label>
        <label>Zona <select value={form.zona} disabled={!form.area} onChange={(e) => setForm((p) => ({ ...p, zona:e.target.value,sitio:"",ubicacion:"" }))}><option value="">Seleccionar zona</option>{zonasDisponibles.map((z) => <option key={z.id} value={z.id}>{z.nombre}</option>)}</select></label></div>
        <label>Sitio técnico <select value={form.sitio} disabled={!form.zona} onChange={(e) => { const sitio = sitios.find((s) => String(s.id) === e.target.value); setForm((p) => ({ ...p, sitio:e.target.value,ubicacion:sitio?.direccion_referencia ?? p.ubicacion })); }}><option value="">Sin sitio asociado</option>{sitiosDisponibles.map((s) => <option key={s.id} value={s.id}>{s.codigo_sitio} — {s.nombre}</option>)}</select></label>
        <label>Equipo o referencia <input maxLength={200} value={form.equipo} onChange={(e) => campo("equipo", e.target.value)} placeholder="Ejemplo: Huawei MA5800-X15" /></label>
        <label>Dirección o referencia <textarea rows={2} maxLength={500} value={form.ubicacion} onChange={(e) => campo("ubicacion", e.target.value)} /></label>
        <button className="gt-primary" disabled={!puedeCrear} type="submit">{guardando ? "Creando…" : "Crear trabajo"}</button>
        <small>* Obligatorio. El código debe ser único. La ubicación es opcional para permitir pruebas.</small>
      </form>
      <div className="gt-asignacion">
        <AsignarChecklist trabajos={trabajos} onAsignado={cargar} />
      </div>
      <div className="gt-listado"><div className="gt-title"><h3>Trabajos registrados</h3><button type="button" onClick={() => void cargar()}>Actualizar</button></div>
        <input aria-label="Buscar trabajos" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar código, técnico o proyecto" />
        {trabajosVisibles.length ? trabajosVisibles.map((t) => <article className="gt-item" key={t.id}><strong>{t.codigo}</strong><span>{t.tipos_proyecto?.nombre ?? "Sin proyecto"} · {t.tecnicos?.nombre_completo ?? "Sin técnico"}</span><small>{t.estado} · {t.checklist_version_id ? "Checklist asignado" : "Checklist clásico/sin asignar"}</small></article>) : <p>No hay trabajos que coincidan.</p>}
      </div>
    </>}
  </section>;
}
