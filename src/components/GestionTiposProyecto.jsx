import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const limpiar = (valor) => String(valor ?? "").trim();
const plantilla = { id: null, codigo: "", nombre: "", descripcion: "" };

export default function GestionTiposProyecto({ onVolver }) {
  const [tipos, setTipos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [incluirArchivados, setIncluirArchivados] = useState(false);
  const [editor, setEditor] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const recargar = useCallback(async () => {
    setCargando(true);
    setError("");
    const { data, error: errorConsulta } = await supabase
      .from("tipos_proyecto")
      .select("id,codigo,nombre,descripcion,activo")
      .order("nombre", { ascending: true });
    if (errorConsulta) setError(`Error al consultar tipos de proyecto: ${errorConsulta.message}. Comprueba el SQL del Paso 22.`);
    else setTipos(data ?? []);
    setCargando(false);
  }, []);

  useEffect(() => { void recargar(); }, [recargar]);

  const visibles = useMemo(() => tipos.filter((tipo) => {
    if (!incluirArchivados && !tipo.activo) return false;
    const texto = `${tipo.codigo ?? ""} ${tipo.nombre ?? ""} ${tipo.descripcion ?? ""}`.toLocaleLowerCase("es");
    return texto.includes(busqueda.trim().toLocaleLowerCase("es"));
  }), [tipos, busqueda, incluirArchivados]);

  const preparar = (tipo = null) => {
    setAviso(""); setError("");
    setEditor(tipo ? { ...tipo } : { ...plantilla });
  };

  const guardar = async (event) => {
    event.preventDefault();
    if (!editor || guardando) return;
    const codigo = limpiar(editor.codigo).toUpperCase();
    const nombre = limpiar(editor.nombre);
    const descripcion = limpiar(editor.descripcion);
    if (!codigo || !nombre) { setError("El código y el nombre son obligatorios."); return; }
    if (codigo.length > 50 || nombre.length > 140) { setError("El código admite 50 caracteres y el nombre, 140."); return; }
    const repetido = tipos.some(t => t.id !== editor.id && (limpiar(t.codigo).toUpperCase() === codigo || limpiar(t.nombre).toLocaleLowerCase("es") === nombre.toLocaleLowerCase("es")));
    if (repetido) { setError("Ya existe un tipo con ese código o nombre."); return; }
    setGuardando(true); setError(""); setAviso("");
    const payload = { codigo, nombre, descripcion: descripcion || null };
    const resultado = editor.id
      ? await supabase.from("tipos_proyecto").update(payload).eq("id", editor.id).select("id").single()
      : await supabase.from("tipos_proyecto").insert({ ...payload, activo: true }).select("id").single();
    if (resultado.error) setError(`No se guardó el proyecto: ${resultado.error.message}`);
    else { setEditor(null); setAviso(editor.id ? "Tipo de proyecto actualizado." : "Tipo de proyecto creado. Aún no tiene etapas ni evidencias configuradas."); await recargar(); }
    setGuardando(false);
  };

  const cambiarEstado = async (tipo) => {
    if (guardando) return;
    const accion = tipo.activo ? "archivar" : "reactivar";
    if (!window.confirm(`¿Deseas ${accion} «${tipo.nombre}»? Los trabajos existentes no se borrarán.`)) return;
    setGuardando(true); setError(""); setAviso("");
    const { error: errorCambio } = await supabase.from("tipos_proyecto")
      .update({ activo: !tipo.activo }).eq("id", tipo.id).select("id").single();
    if (errorCambio) setError(`No se pudo cambiar el estado: ${errorCambio.message}`);
    else { setAviso(`Tipo de proyecto ${tipo.activo ? "archivado" : "reactivado"}.`); await recargar(); }
    setGuardando(false);
  };

  return (
    <section className="catalogo-container" aria-label="Tipos de proyecto">
      <div className="catalogo-cabecera">
        <button type="button" className="catalogo-volver" onClick={onVolver}>← Volver a Administración</button>
        <h2>Tipos de proyecto</h2>
        <p>Crea, edita y archiva tipos de trabajo definidos por Force Telecom. Los requisitos fotográficos se configurarán en el Paso 23.</p>
      </div>
      <div className="catalogo-herramientas">
        <input aria-label="Buscar tipos de proyecto" placeholder="Buscar por código o nombre" value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        <button type="button" onClick={() => preparar()}>+ Nuevo</button>
      </div>
      <label className="catalogo-filtro"><input type="checkbox" checked={incluirArchivados} onChange={e => setIncluirArchivados(e.target.checked)} /> Mostrar también archivados</label>
      {error && <p role="alert" className="catalogo-error">⚠ {error}</p>}
      {aviso && <p role="status" className="catalogo-ok">✓ {aviso}</p>}
      {editor && <form className="catalogo-form" onSubmit={guardar}>
        <h3>{editor.id ? "Editar tipo de proyecto" : "Nuevo tipo de proyecto"}</h3>
        <label>Código interno <input required maxLength={50} placeholder="Ejemplo: CODIGO-INTERNO" value={editor.codigo ?? ""} onChange={e => setEditor(v => ({ ...v, codigo: e.target.value }))}/></label>
        <label>Nombre oficial <input required maxLength={140} placeholder="Nombre indicado por la empresa" value={editor.nombre ?? ""} onChange={e => setEditor(v => ({ ...v, nombre: e.target.value }))}/></label>
        <label>Descripción <textarea rows={3} maxLength={2000} value={editor.descripcion ?? ""} onChange={e => setEditor(v => ({ ...v, descripcion: e.target.value }))}/></label>
        <p className="catalogo-aviso">Crear el tipo no modifica el checklist POWER ON ni asigna automáticamente nuevos requisitos.</p>
        <div className="catalogo-acciones"><button type="submit" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</button><button type="button" className="catalogo-cancelar" disabled={guardando} onClick={() => setEditor(null)}>Cancelar</button></div>
      </form>}
      {cargando ? <p className="catalogo-vacio">Cargando tipos de proyecto…</p> : visibles.length === 0 ? <p className="catalogo-vacio">No hay tipos de proyecto para mostrar.</p> :
        <div className="catalogo-lista">{visibles.map(tipo => <article className="catalogo-item" key={tipo.id}>
          <div className="catalogo-item-principal"><strong>{tipo.nombre}</strong><span className={`catalogo-estado ${tipo.activo ? "" : "inactivo"}`}>{tipo.activo ? "Activo" : "Archivado"}</span></div>
          <p><strong>Código:</strong> {tipo.codigo || "Sin código (registro anterior)"}</p>
          {tipo.descripcion && <p>{tipo.descripcion}</p>}
          <div className="catalogo-item-acciones"><button type="button" disabled={guardando} onClick={() => preparar(tipo)}>Editar</button><button type="button" disabled={guardando} onClick={() => cambiarEstado(tipo)}>{tipo.activo ? "Archivar" : "Reactivar"}</button></div>
        </article>)}</div>}
    </section>
  );
}
