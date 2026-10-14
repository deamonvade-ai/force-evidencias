import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const MODULOS = {
  areas: { tabla: 'ft_areas', titulo: 'Áreas', campos: ['nombre', 'descripcion'] },
  zonas: { tabla: 'ft_zonas', titulo: 'Zonas', campos: ['nombre', 'descripcion', 'area_id'] },
  sitios: { tabla: 'ft_sitios', titulo: 'Sitios', campos: ['codigo_sitio', 'nombre', 'codigo_du', 'direccion_referencia', 'descripcion', 'zona_id'] },
};
const limpio = (valor) => typeof valor === 'string' ? valor.trim() : '';
const vacio = { nombre:'', descripcion:'', area_id:'', zona_id:'', codigo_sitio:'', codigo_du:'', direccion_referencia:'' };

export default function GestionUbicaciones({ onVolver }) {
  const [modulo, setModulo] = useState('areas');
  const [datos, setDatos] = useState({ areas:[], zonas:[], sitios:[] });
  const [cargando, setCargando] = useState(true);
  const [operando, setOperando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [buscar, setBuscar] = useState('');
  const [mostrarArchivados, setMostrarArchivados] = useState(false);
  const [formulario, setFormulario] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const [areas, zonas, sitios] = await Promise.all([
        supabase.from('ft_areas').select('*').order('nombre'),
        supabase.from('ft_zonas').select('*').order('nombre'),
        supabase.from('ft_sitios').select('*').order('nombre'),
      ]);
      for (const respuesta of [areas, zonas, sitios]) if (respuesta.error) throw respuesta.error;
      setDatos({ areas:areas.data ?? [], zonas:zonas.data ?? [], sitios:sitios.data ?? [] });
    } catch (e) {
      setError(`No se pudieron cargar los catálogos: ${e.message}. Verifica el SQL y los permisos del supervisor.`);
    } finally { setCargando(false); }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const actuales = useMemo(() => datos[modulo].filter(item => {
    if (!mostrarArchivados && !item.activo) return false;
    const texto = Object.values(item).filter(v => typeof v === 'string').join(' ').toLowerCase();
    return texto.includes(buscar.toLowerCase().trim());
  }), [datos, modulo, buscar, mostrarArchivados]);

  const abrirNuevo = () => { setError(''); setMensaje(''); setFormulario({ ...vacio, id:null, activo:true }); };
  const abrirEditar = (item) => { setError(''); setMensaje(''); setFormulario({ ...vacio, ...item, area_id:item.area_id ?? '', zona_id:item.zona_id ?? '' }); };
  const cambiar = (campo, valor) => setFormulario(prev => ({ ...prev, [campo]:valor }));

  const guardar = async (e) => {
    e.preventDefault();
    if (operando || !formulario) return;
    const f = formulario;
    if (!limpio(f.nombre)) { setError('El nombre es obligatorio.'); return; }
    if (modulo === 'sitios' && !limpio(f.codigo_sitio)) { setError('El código de sitio es obligatorio.'); return; }
    if (modulo === 'zonas' && !f.area_id) { setError('Selecciona un área.'); return; }
    if (modulo === 'sitios' && !f.zona_id) { setError('Selecciona una zona.'); return; }
    setOperando(true); setError(''); setMensaje('');
    const datosGuardar = {};
    for (const campo of MODULOS[modulo].campos) {
      datosGuardar[campo] = ['area_id','zona_id'].includes(campo) ? (f[campo] || null) : (limpio(f[campo]) || null);
    }
    try {
      const consulta = supabase.from(MODULOS[modulo].tabla);
      const respuesta = f.id
        ? await consulta.update(datosGuardar).eq('id', f.id).select('id').single()
        : await consulta.insert(datosGuardar).select('id').single();
      if (respuesta.error) throw respuesta.error;
      setFormulario(null);
      setMensaje(f.id ? 'Cambios guardados correctamente.' : 'Registro creado correctamente.');
      await cargar();
    } catch (e2) { setError(`No se pudo guardar: ${e2.message}`); }
    finally { setOperando(false); }
  };

  const cambiarActivo = async (item) => {
    const accion = item.activo ? 'archivar' : 'reactivar';
    if (!window.confirm(`¿Deseas ${accion} “${item.nombre}”? Los datos existentes no se eliminarán.`)) return;
    setOperando(true); setError(''); setMensaje('');
    try {
      const { data, error: e } = await supabase.from(MODULOS[modulo].tabla)
        .update({activo:!item.activo}).eq('id',item.id).select('id').single();
      if (e) throw e;
      if (!data) throw new Error('No se pudo verificar el cambio.');
      setMensaje(item.activo ? 'Registro archivado.' : 'Registro reactivado.');
      await cargar();
    } catch (e2) { setError(`No se pudo cambiar el estado: ${e2.message}`); }
    finally { setOperando(false); }
  };
  const areaNombre = (id) => datos.areas.find(x => x.id === id)?.nombre ?? 'Área no disponible';
  const zonaNombre = (id) => datos.zonas.find(x => x.id === id)?.nombre ?? 'Zona no disponible';
  const opcionesAreas = datos.areas.filter(x => x.activo || x.id === formulario?.area_id);
  const opcionesZonas = datos.zonas.filter(x => x.activo || x.id === formulario?.zona_id);

  return (
    <section className="catalogo-container" aria-label="Administrar áreas, zonas y sitios">
      <div className="catalogo-cabecera">
        <button type="button" className="catalogo-volver" onClick={onVolver}>← Administración</button>
        <h2>Áreas, zonas y sitios</h2>
        <p>Organiza los lugares de trabajo sin modificar el código. Archivar no elimina el historial.</p>
      </div>
      <div className="catalogo-pestanas" role="group" aria-label="Tipo de catálogo">
        {Object.entries(MODULOS).map(([clave, config]) => (
          <button key={clave} type="button" aria-pressed={modulo === clave}
            className={modulo === clave ? 'catalogo-tab activa' : 'catalogo-tab'}
            onClick={() => { setModulo(clave); setFormulario(null); setBuscar(''); setError(''); setMensaje(''); }}>
            {config.titulo} <span>{datos[clave].length}</span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="catalogo-error">⚠ {error}</p>}
      {mensaje && <p role="status" className="catalogo-ok">✓ {mensaje}</p>}
      <div className="catalogo-herramientas">
        <input aria-label="Buscar registros" placeholder={`Buscar ${MODULOS[modulo].titulo.toLowerCase()}...`} value={buscar} onChange={e => setBuscar(e.target.value)}/>
        <button type="button" onClick={abrirNuevo} disabled={operando || cargando}>+ Nuevo</button>
      </div>
      <label className="catalogo-filtro"><input type="checkbox" checked={mostrarArchivados} onChange={e=>setMostrarArchivados(e.target.checked)}/> Mostrar archivados</label>
      {formulario && <form className="catalogo-form" onSubmit={guardar}>
        <h3>{formulario.id ? 'Editar' : 'Crear'} {MODULOS[modulo].titulo.toLowerCase().slice(0, -1)}</h3>
        {modulo === 'zonas' && <label>Área *<select value={formulario.area_id} onChange={e=>cambiar('area_id',e.target.value)} required>
          <option value="">Seleccionar área</option>{opcionesAreas.map(x=><option key={x.id} value={x.id}>{x.nombre}{!x.activo?' (archivada)':''}</option>)}
        </select></label>}
        {modulo === 'sitios' && <label>Zona *<select value={formulario.zona_id} onChange={e=>cambiar('zona_id',e.target.value)} required>
          <option value="">Seleccionar zona</option>{opcionesZonas.map(x=><option key={x.id} value={x.id}>{areaNombre(x.area_id)} / {x.nombre}{!x.activo?' (archivada)':''}</option>)}
        </select></label>}
        {modulo === 'sitios' && <label>Código de sitio *<input maxLength={90} value={formulario.codigo_sitio} onChange={e=>cambiar('codigo_sitio',e.target.value)} required placeholder="Código asignado por la empresa"/></label>}
        <label>Nombre *<input maxLength={140} required value={formulario.nombre} onChange={e=>cambiar('nombre',e.target.value)} placeholder="Nombre oficial"/></label>
        {modulo === 'sitios' && <>
          <label>Código DU (opcional)<input maxLength={90} value={formulario.codigo_du} onChange={e=>cambiar('codigo_du',e.target.value)} placeholder="DU, si corresponde"/></label>
          <label>Dirección de referencia (opcional)<textarea rows="2" maxLength={500} value={formulario.direccion_referencia} onChange={e=>cambiar('direccion_referencia',e.target.value)}/></label>
        </>}
        <label>Descripción (opcional)<textarea rows="3" maxLength={1000} value={formulario.descripcion} onChange={e=>cambiar('descripcion',e.target.value)}/></label>
        <div className="catalogo-acciones"><button type="submit" disabled={operando}>{operando ? 'Guardando...' : 'Guardar'}</button><button type="button" className="catalogo-cancelar" onClick={()=>setFormulario(null)} disabled={operando}>Cancelar</button></div>
      </form>}
      {cargando ? <p>Cargando registros...</p> : actuales.length === 0 ? <div className="catalogo-vacio">No hay registros que coincidan. Puedes crear el primero usando «+ Nuevo».</div> :
      <div className="catalogo-lista">{actuales.map(item=><article className="catalogo-item" key={item.id}>
        <div className="catalogo-item-principal"><strong>{item.nombre}</strong><span className={item.activo?'catalogo-estado':'catalogo-estado inactivo'}>{item.activo?'Activo':'Archivado'}</span></div>
        {modulo === 'zonas' && <p>Área: {areaNombre(item.area_id)}</p>}
        {modulo === 'sitios' && <><p>Código: {item.codigo_sitio} {item.codigo_du ? `· DU: ${item.codigo_du}` : ''}</p><p>Zona: {zonaNombre(item.zona_id)}</p>{item.direccion_referencia && <p>{item.direccion_referencia}</p>}</>}
        {item.descripcion && <p>{item.descripcion}</p>}
        <div className="catalogo-item-acciones"><button type="button" disabled={operando} onClick={()=>abrirEditar(item)}>Editar</button><button type="button" disabled={operando} onClick={()=>cambiarActivo(item)}>{item.activo?'Archivar':'Reactivar'}</button></div>
      </article>)}</div>}
      <p className="catalogo-aviso">Los nuevos sitios todavía no se asignan automáticamente a trabajos existentes. Esa integración se realizará en el paso de asignaciones.</p>
    </section>
  );
}
