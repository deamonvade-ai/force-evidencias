import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import FotoReferencia from "./FotoReferencia";
import UbicacionFoto from "./UbicacionFoto";
import { dimensionesValidas, brilloValido, evaluarChecklist, puedeCorregirFoto } from "../lib/validacionesOperativas";
import "./GestionFotosDinamicas.css";

const BUCKET = "evidencias-dinamicas";
const MAX_BYTES = 1024 * 1024;

// Solo se solicita limpiar la miniatura recién subida tras un error.
// La política Storage RLS debe impedir borrar una foto actual o histórica.
async function limpiarCargaFallida(ruta) {
  const { data, error } = await supabase.storage.from(BUCKET).remove([ruta]);
  // Un DELETE sin error no necesariamente elimina un archivo si RLS
  // lo protegió (p. ej. si el INSERT DB sí alcanzó a guardarse).
  return !error && Array.isArray(data) && data.length > 0;
}

function cargarImagen(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo abrir la fotografía.")); };
    img.src = url;
  });
}

async function crearMiniatura(file) {
  if (!file.type.startsWith("image/")) throw new Error("Selecciona una fotografía válida.");
  const imagen = await cargarImagen(file);
  if (!dimensionesValidas(imagen.naturalWidth, imagen.naturalHeight)) {
    throw new Error(
      `La imagen mide ${imagen.naturalWidth} × ${imagen.naturalHeight} píxeles. ` +
      "Se requiere al menos 800 × 600 (o 600 × 800 en vertical)."
    );
  }
  const escala = Math.min(1, 1280 / Math.max(imagen.naturalWidth, imagen.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(imagen.naturalWidth * escala);
  canvas.height = Math.round(imagen.naturalHeight * escala);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("El navegador no permite procesar fotografías.");
  context.drawImage(imagen, 0, 0, canvas.width, canvas.height);
  const pixeles = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let brillo = 0;
  for (let i = 0; i < pixeles.length; i += 4) {
    brillo += .299 * pixeles[i] + .587 * pixeles[i+1] + .114 * pixeles[i+2];
  }
  brillo = Math.round(brillo / (pixeles.length / 4));
  if (!brilloValido(brillo)) throw new Error("La imagen está demasiado oscura o iluminada. Intenta otra fotografía.");
  const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", .70));
  if (!blob || blob.size > MAX_BYTES) throw new Error("La miniatura supera 1 MB; usa una imagen de menor tamaño.");
  return { blob, ancho: imagen.naturalWidth, alto: imagen.naturalHeight, brillo };
}

function obtenerGPS() {
  return new Promise((resolve) => {
    const fecha = new Date();
    const vacio = { fecha_captura: fecha.toISOString(), latitud: null, longitud: null,
      precision_gps: null, altitud_gps: null, precision_altitud_gps: null,
      direccion_gps: null, distrito_gps: null };
    if (!navigator.geolocation) { resolve({ ...vacio, aviso: "Dispositivo sin geolocalización." }); return; }
    navigator.geolocation.getCurrentPosition(async pos => {
      const datos = { ...vacio, fecha_captura: new Date(pos.timestamp).toISOString(),
        latitud: pos.coords.latitude, longitud: pos.coords.longitude,
        precision_gps: pos.coords.accuracy, altitud_gps: pos.coords.altitude,
        precision_altitud_gps: pos.coords.altitudeAccuracy };
      try {
        const params = new URLSearchParams({ lat: String(datos.latitud), lon: String(datos.longitud),
          format: "jsonv2", addressdetails: "1", "accept-language": "es" });
        const respuesta = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`,
          { headers: { Accept: "application/json" } });
        if (respuesta.ok) {
          const json = await respuesta.json();
          datos.direccion_gps = json.display_name || null;
          datos.distrito_gps = json.address?.city_district || json.address?.suburb || json.address?.city || null;
        }
      } catch { /* Guardamos las coordenadas aunque falle la dirección. */ }
      resolve(datos);
    }, () => resolve({ ...vacio, aviso: "GPS no disponible o permiso denegado." }),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  });
}

function FotoGuardada({ foto }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let activo = true;
    supabase.storage.from(BUCKET).createSignedUrl(foto.miniatura_url, 900).then(({ data }) => {
      if (activo) setUrl(data?.signedUrl || "");
    });
    return () => { activo = false; };
  }, [foto.miniatura_url]);
  return <div className="ft25c-foto">
    {url ? <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Foto ${foto.numero_foto}`} /></a> : <span>Miniatura no disponible</span>}
    <small>Foto {foto.numero_foto} · {foto.estado.replaceAll("_", " ")}</small>
    <UbicacionFoto foto={foto} />
    {foto.observacion && <small>Observación: {foto.observacion}</small>}
  </div>;
}

export default function GestionFotosDinamicas({ trabajo, version, onResumenCambio }) {
  const [fotos, setFotos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState("");
  const [envio, setEnvio] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [corrigiendo, setCorrigiendo] = useState("");

  const recargar = useCallback(async () => {
    if (!trabajo?.id || !version?.id) return;
    setCargando(true);
    const resEnvio = await supabase.from("ft_envios_revision").select("id,estado,enviado_en").eq("trabajo_id", trabajo.id).maybeSingle();
    if (resEnvio.error) setError(`No se pudo consultar el envío: ${resEnvio.error.message}`);
    else setEnvio(resEnvio.data);
    const { data, error: e } = await supabase.from("ft_evidencias_fotos")
      .select("id,trabajo_id,requisito_id,numero_foto,estado,miniatura_url,observacion,latitud,longitud,precision_gps,direccion_gps")
      .eq("trabajo_id", trabajo.id).eq("checklist_version_id", version.id)
      .order("numero_foto");
    if (e) setError(`No se pudieron leer las fotos: ${e.message}`);
    else {
      setFotos(data || []);
      onResumenCambio?.({ total: (data || []).length, estado: resEnvio.data?.estado || "borrador" });
    }
    setCargando(false);
  }, [trabajo?.id, version?.id, onResumenCambio]);
  useEffect(() => { void recargar(); }, [recargar]);

  async function subir(req, file) {
    if (!file || subiendo || envio) return;
    setError(""); setAviso(""); setSubiendo(req.id);
    let ruta = "";
    let subidoAStorage = false;
    try {
      const max = Number(req.max_fotos);
      const existentes = fotos.filter(f => f.requisito_id === req.id);
      if (existentes.length >= max) throw new Error("Se alcanzó el máximo de fotografías.");
      const slot = Array.from({ length: max }, (_, i) => i + 1).find(n => !existentes.some(f => f.numero_foto === n));
      if (!slot) throw new Error("No hay espacio para otra fotografía.");
      const { data: usuario, error: authError } = await supabase.auth.getUser();
      if (authError || !usuario?.user) throw new Error("La sesión ha caducado.");
      const mini = await crearMiniatura(file);
      const gps = await obtenerGPS();
      ruta = `${usuario.user.id}/${trabajo.id}/${req.id}/${crypto.randomUUID()}.jpg`;
      const { error: storageError } = await supabase.storage.from(BUCKET)
        .upload(ruta, mini.blob, { contentType: "image/jpeg", cacheControl: "3600", upsert: false });
      if (storageError) throw storageError;
      subidoAStorage = true;
      const registro = { trabajo_id: trabajo.id, checklist_version_id: version.id,
        requisito_id: req.id, numero_foto: slot, miniatura_url: ruta,
        foto_original_nombre: file.name, creado_por: usuario.user.id,
        ancho_imagen: mini.ancho, alto_imagen: mini.alto, brillo: mini.brillo, ...gps };
      delete registro.aviso;
      const { error: dbError } = await supabase.from("ft_evidencias_fotos").insert(registro);
      if (dbError) throw dbError;
      setAviso(gps.aviso ? `Foto ${slot} cargada; ${gps.aviso}` : `Foto ${slot} cargada. Pendiente de envío formal.`);
      await recargar();
    } catch (e) {
      let avisoLimpieza = "";
      if (subidoAStorage) {
        try {
          const eliminada = await limpiarCargaFallida(ruta);
          avisoLimpieza = eliminada
            ? " Se retiró la miniatura temporal después del fallo."
            : " La miniatura no pudo retirarse; solicita revisión al supervisor.";
        } catch {
          avisoLimpieza = " No pudo verificarse la limpieza; solicita revisión al supervisor.";
        }
      }
      setError(`No se pudo enviar: ${e.message}.${avisoLimpieza}`);
    } finally { setSubiendo(""); }
  }

  async function corregir(foto, file) {
    if (!file || !puedeCorregirFoto(envio?.estado, foto.estado) || corrigiendo) return;
    setError(""); setAviso(""); setCorrigiendo(foto.id);
    let ruta = "";
    let subidoAStorage = false;
    try {
      const { data: identidad, error: authError } = await supabase.auth.getUser();
      if (authError || !identidad?.user) throw new Error("Sesión caducada.");
      const mini = await crearMiniatura(file);
      const gps = await obtenerGPS();
      ruta = `${identidad.user.id}/${trabajo.id}/${foto.requisito_id}/${crypto.randomUUID()}.jpg`;
      const { error: eStorage } = await supabase.storage.from(BUCKET).upload(ruta, mini.blob,
        { contentType: "image/jpeg", upsert: false });
      if (eStorage) throw eStorage;
      subidoAStorage = true;
      const datos = { ...gps, foto_original_nombre: file.name, ancho_imagen: mini.ancho,
        alto_imagen: mini.alto, brillo: mini.brillo };
      delete datos.aviso;
      const { error: e } = await supabase.rpc("ft_corregir_foto_observada",
        { p_foto_id: foto.id, p_ruta: ruta, p_datos: datos });
      if (e) throw new Error(e.message);
      setAviso(`Foto ${foto.numero_foto} corregida. Pulsa Reenviar correcciones cuando termines.`);
      await recargar();
    } catch (e) {
      let avisoLimpieza = "";
      if (subidoAStorage) {
        try {
          const eliminada = await limpiarCargaFallida(ruta);
          avisoLimpieza = eliminada
            ? " Se retiró la miniatura temporal después del fallo."
            : " La miniatura no pudo retirarse; solicita revisión al supervisor.";
        } catch {
          avisoLimpieza = " No pudo verificarse la limpieza; solicita revisión al supervisor.";
        }
      }
      setError(`No se corrigió: ${e.message}.${avisoLimpieza}`);
    }
    finally { setCorrigiendo(""); }
  }
  async function reenviar() {
    if (!window.confirm("¿Reenviar todas las correcciones al supervisor?")) return;
    setEnviando(true); setError(""); setAviso("");
    const { error: e } = await supabase.rpc("ft_reenviar_correcciones", { p_trabajo_id: trabajo.id });
    if (e) setError(`No se reenviaron: ${e.message}`);
    else { setAviso("Correcciones reenviadas."); await recargar(); }
    setEnviando(false);
  }
  const listo = evaluarChecklist(version.contenido, fotos).completo;
  async function enviarRevision() {
    if (!listo || envio || subiendo || enviando) return;
    if (!window.confirm("¿Enviar todas las fotografías del trabajo a revisión? Después no podrás agregar más fotos en este piloto.")) return;
    setEnviando(true); setError(""); setAviso("");
    const { error: e } = await supabase.rpc("ft_enviar_trabajo_revision", { p_trabajo_id: trabajo.id });
    if (e) setError(`No se envió: ${e.message}`);
    else { setAviso("Trabajo enviado formalmente a revisión del supervisor."); await recargar(); }
    setEnviando(false);
  }
  return <div className="ft25c">
    <h3>Checklist publicado · Versión {version.version}</h3>
    <p>Captura cada foto con su fecha y GPS. Las miniaturas se almacenan en Supabase; conserva los originales en el dispositivo. La ubicación corresponde al dispositivo al cargar la imagen, no necesariamente al lugar donde se tomó.</p>
    {error && <p className="ft25c-error" role="alert">⚠ {error}</p>}
    {aviso && <p className="ft25c-aviso" role="status">✓ {aviso}</p>}
    <div className="ft25c-resumen" role="status"><strong>{fotos.length}</strong> fotografías registradas · <strong>{fotos.filter(f => f.estado === "aprobada").length}</strong> aprobadas · <strong>{fotos.filter(f => f.estado === "observada").length}</strong> observadas</div>
    {cargando && <p>Cargando fotografías…</p>}
    {envio && <p className="ft25c-aviso">Estado del envío: {envio.estado}. {envio.estado === "correccion" ? "Corrige únicamente las fotos observadas." : `Último envío: ${new Date(envio.enviado_en).toLocaleString("es-PE")}`}</p>}
    {(version.contenido?.etapas || []).map((etapa, i) => <section className="ft25c-etapa" key={etapa.id}>
      <h4>{i+1}. {etapa.nombre}</h4><p>{etapa.descripcion}</p>
      {(etapa.requisitos || []).map(req => {
        const propias = fotos.filter(f => f.requisito_id === req.id);
        const min = Number(req.min_fotos || 0);
        const max = Number(req.max_fotos || 1);
        const lista = propias.filter(f => f.estado !== "observada");
        return <div className="ft25c-requisito" key={req.id}>
          <strong>{req.titulo}</strong><p>{req.instrucciones}</p>
          {req.referencia_imagen && <FotoReferencia ruta={req.referencia_imagen} soloLectura />}
          <p><b>{propias.length}/{max}</b> fotos cargadas · Mínimo {min} · {req.obligatorio ? "Obligatorio" : "Opcional"}</p>
          <p className="ft25c-estado">{lista.length >= min ? "Mínimo cargado" : "Faltan fotos por enviar"}</p>
          <div className="ft25c-grid">{propias.map(f => <div key={f.id}>
            <FotoGuardada foto={f}/>
            {envio?.estado === "correccion" && f.estado === "observada" && <label className="ft25c-boton">
              {corrigiendo === f.id ? "Corrigiendo…" : `Corregir foto ${f.numero_foto}`}
              <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment"
                disabled={!!corrigiendo} hidden onChange={e => { const file=e.target.files?.[0];e.target.value="";void corregir(f,file); }}/>
            </label>}
          </div>)}</div>
          {!envio && propias.length < max && <label className="ft25c-boton">
            {subiendo === req.id ? "Enviando…" : "+ Agregar fotografía"}
            <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment"
              disabled={!!subiendo} onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; void subir(req, file); }} hidden />
          </label>}
        </div>;
      })}
    </section>)}
    {!envio && <button type="button" className="ft25c-enviar" disabled={!listo || fotos.length === 0 || !!subiendo || enviando || cargando}
      onClick={enviarRevision}>{enviando ? "Enviando…" : listo ? "Enviar trabajo a revisión" : "Completa las fotos obligatorias para enviar"}</button>}
    {envio?.estado === "correccion" && <button type="button" className="ft25c-enviar"
      disabled={enviando || !!corrigiendo || fotos.some(f=>f.estado === "observada") || !fotos.some(f=>f.estado === "pendiente_revision")}
      onClick={reenviar}>{enviando ? "Reenviando…" : "Reenviar correcciones"}</button>}
    <small>Los originales permanecen en tu dispositivo. No los elimines antes de exportarlos.</small>
  </div>;
}
