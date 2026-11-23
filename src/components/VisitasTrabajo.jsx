import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./VisitasTrabajo.css";

function localizar() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Este dispositivo no dispone de geolocalización."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (![latitude, longitude, accuracy].every(Number.isFinite) || accuracy <= 0 || accuracy > 2000) {
          reject(new Error("La ubicación obtenida no tiene precisión suficiente (máximo 2000 m)."));
          return;
        }
        resolve({ p_latitud: latitude, p_longitud: longitude, p_precision_m: accuracy });
      },
      (err) => reject(new Error(
        err.code === 1 ? "Permiso de ubicación denegado. Autorízalo desde el navegador." :
        err.code === 3 ? "Se agotó el tiempo de espera del GPS. Prueba nuevamente al aire libre." :
        "No se pudo obtener la ubicación GPS."
      )),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  });
}

function fecha(fechaIso) {
  return fechaIso ? new Date(fechaIso).toLocaleString("es-PE", { dateStyle: "short", timeStyle: "short" }) : "—";
}

function PuntoGPS({ lat, lon, precision }) {
  if (lat == null || lon == null) return <small>GPS no disponible</small>;
  return <div className="vst-gps">
    <small>GPS: {Number(lat).toFixed(6)}, {Number(lon).toFixed(6)} · Precisión ±{Math.round(Number(precision))} m</small>
    <a target="_blank" rel="noopener noreferrer" href={"https://www.google.com/maps?q=" + encodeURIComponent(lat + "," + lon)}>Ver en mapa</a>
  </div>;
}

export default function VisitasTrabajo({ trabajo, rol }) {
  const [visitas, setVisitas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [registrando, setRegistrando] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const cargar = useCallback(async () => {
    if (!trabajo?.id) return;
    setCargando(true);
    const { data, error: e } = await supabase.from("ft_visitas_trabajo")
      .select("id,trabajo_id,checkin_en,checkin_latitud,checkin_longitud,checkin_precision_m,checkout_en,checkout_latitud,checkout_longitud,checkout_precision_m")
      .eq("trabajo_id", trabajo.id).order("checkin_en", { ascending: false });
    if (e) setError("No se pudieron consultar las visitas: " + e.message);
    else { setVisitas(data || []); setError(""); }
    setCargando(false);
  }, [trabajo?.id]);

  useEffect(() => { void cargar(); }, [cargar]);

  const abierta = visitas.find((v) => !v.checkout_en);
  const esTecnico = rol === "tecnico";
  const puedeEntrar = esTecnico && trabajo.estado === "en_proceso" && !!trabajo.sitio_id && !abierta;

  async function registrar(tipo) {
    if (registrando) return;
    if (tipo === "checkin" && !puedeEntrar) return;
    if (tipo === "checkout" && (!esTecnico || !abierta)) return;
    setRegistrando(tipo);
    setError("");
    setAviso("");
    try {
      // Se solicita el GPS únicamente después de pulsar el botón.
      const coords = await localizar();
      const nombre = tipo === "checkin" ? "entrada" : "salida";
      const mensaje = tipo === "checkin"
        ? "¿Confirmar entrada al trabajo? Se almacenarán la hora del servidor y tu ubicación actual."
        : "¿Confirmar salida? Se almacenarán la hora del servidor y tu ubicación actual.";
      if (!window.confirm(mensaje)) return;
      const funcion = tipo === "checkin" ? "ft_registrar_checkin" : "ft_registrar_checkout";
      const { error: e } = await supabase.rpc(funcion, { p_trabajo_id: trabajo.id, ...coords });
      if (e) throw e;
      await cargar();
      setAviso("Registro de " + nombre + " guardado correctamente.");
    } catch (e) {
      setError(e.message || "No se pudo registrar la visita.");
    } finally {
      setRegistrando("");
    }
  }

  return <section className="vst" aria-label="Registro de visitas GPS">
    <h3>Registro de visita GPS</h3>
    <p>Entrada y salida independientes de las fotografías. La hora proviene del servidor; el GPS corresponde al dispositivo en el momento del registro.</p>
    {!trabajo.sitio_id && <p className="vst-note">Este trabajo no tiene sitio técnico asignado. No se puede iniciar una nueva visita hasta asociarlo.</p>}
    {trabajo.sitio_id && <p className="vst-note">El sitio está asociado al trabajo, pero aún no tiene coordenadas de referencia: el sistema registra GPS, no verifica distancia al sitio.</p>}
    {error && <p role="alert" className="vst-error">⚠ {error}</p>}
    {aviso && <p role="status" className="vst-ok">✓ {aviso}</p>}
    {esTecnico && <div className="vst-actions">
      <button type="button" disabled={!puedeEntrar || !!registrando || cargando} onClick={() => void registrar("checkin")}>
        {registrando === "checkin" ? "Obteniendo GPS…" : "Registrar entrada"}
      </button>
      <button type="button" disabled={!abierta || !!registrando || cargando} onClick={() => void registrar("checkout")}>
        {registrando === "checkout" ? "Obteniendo GPS…" : "Registrar salida"}
      </button>
    </div>}
    <div className="vst-history">
      <div className="vst-history-title"><strong>Historial ({visitas.length})</strong>
        <button type="button" onClick={() => void cargar()} disabled={cargando || !!registrando}>Actualizar</button>
      </div>
      {cargando && <p>Cargando visitas…</p>}
      {!cargando && visitas.length === 0 && <p>No hay visitas registradas para este trabajo.</p>}
      {visitas.map(v => <article key={v.id} className="vst-item">
        <strong>{v.checkout_en ? "Visita completada" : "Visita en curso"}</strong>
        <div><b>Entrada:</b> {fecha(v.checkin_en)}</div>
        <PuntoGPS lat={v.checkin_latitud} lon={v.checkin_longitud} precision={v.checkin_precision_m} />
        <div><b>Salida:</b> {fecha(v.checkout_en)}</div>
        {v.checkout_en && <PuntoGPS lat={v.checkout_latitud} lon={v.checkout_longitud} precision={v.checkout_precision_m} />}
      </article>)}
    </div>
  </section>;
}
