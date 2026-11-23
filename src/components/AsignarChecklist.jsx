import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function AsignarChecklist({ trabajos, onAsignado }) {
  const [versiones, setVersiones] = useState([]);
  const [trabajoId, setTrabajoId] = useState("");
  const [versionId, setVersionId] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    let activo = true;
    (async () => {
      const { data, error } = await supabase.from("ft_checklist_versiones")
        .select("id,tipo_proyecto_id,version,publicado_en")
        .order("version", { ascending: false });
      if (!activo) return;
      if (error) setMensaje(`No se pudieron consultar versiones: ${error.message}`);
      else setVersiones(data ?? []);
    })();
    return () => { activo = false; };
  }, []);
  const trabajo = trabajos.find(t => String(t.id) === trabajoId);
  const compatibles = useMemo(() => versiones.filter(v => trabajo &&
    String(v.tipo_proyecto_id) === String(trabajo.tipo_proyecto_id)), [versiones, trabajo]);
  const asignar = async () => {
    if (!trabajo || !versionId || ocupado || trabajo.checklist_version_id) return;
    if (!window.confirm(`¿Asignar la versión elegida al trabajo ${trabajo.codigo}? Esta operación quedará bloqueada después de asignarse.`)) return;
    setOcupado(true); setMensaje("");
    const { error } = await supabase.rpc("ft_asignar_version_trabajo", {
      p_trabajo_id: String(trabajo.id), p_version_id: versionId,
    });
    if (error) setMensaje(`No se pudo asignar: ${error.message}`);
    else { setMensaje("Versión asignada. El técnico podrá consultar el checklist publicado."); setVersionId(""); await onAsignado(); }
    setOcupado(false);
  };
  return <section className="project-summary-card" aria-label="Asignación de checklist publicado">
    <h3>Asignar checklist publicado</h3>
    <p>Asigna una versión publicada a un trabajo existente que todavía no tenga checklist asignado ni evidencias registradas. La asignación queda bloqueada después de confirmarse.</p>
    <label style={{display:"block", marginBottom:12}}>Trabajo
      <select style={{display:"block",width:"100%",padding:10}} value={trabajoId}
        onChange={e => {setTrabajoId(e.target.value);setVersionId("");setMensaje("");}}>
        <option value="">Selecciona un trabajo</option>
        {trabajos.map(t => <option key={t.id} value={t.id}>{t.codigo} — {t.tipos_proyecto?.nombre ?? "Proyecto"}</option>)}
      </select>
    </label>
    {trabajo?.checklist_version_id ? <p>Este trabajo ya tiene una versión asignada y no se puede reemplazar desde este panel.</p> : <>
      <label style={{display:"block",marginBottom:12}}>Versión publicada
        <select style={{display:"block",width:"100%",padding:10}} value={versionId} onChange={e=>setVersionId(e.target.value)}>
          <option value="">Selecciona una versión compatible</option>
          {compatibles.map(v=><option value={v.id} key={v.id}>Versión {v.version}</option>)}
        </select>
      </label>
      <button className="primary-button" type="button" disabled={!versionId||ocupado} onClick={asignar}>
        {ocupado?"Asignando…":"Asignar versión al trabajo"}
      </button>
    </>}
    {mensaje && <p role="status">{mensaje}</p>}
  </section>;
}
