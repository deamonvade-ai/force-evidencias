/** Ubicación capturada por el navegador al registrar la foto, no EXIF original. */
export default function UbicacionFoto({ foto }) {
  const registrada = foto.latitud !== null && foto.latitud !== undefined
    && foto.longitud !== null && foto.longitud !== undefined
    && Number.isFinite(Number(foto.latitud))
    && Number.isFinite(Number(foto.longitud));
  const lat = Number(foto.latitud);
  const lon = Number(foto.longitud);
  const precision = Number(foto.precision_gps);

  return <div className="ft25c-gps">
    <small><strong>GPS: </strong>{registrada ? "Registrado" : "No registrado (sin permiso, señal o tiempo de espera)"}</small>
    {registrada && <>
      <small>Coordenadas: {lat.toFixed(6)}, {lon.toFixed(6)}</small>
      {foto.precision_gps != null && Number.isFinite(precision) && <small>Precisión aproximada: {Math.round(precision)} m</small>}
      {foto.direccion_gps && <small>Dirección aproximada: {foto.direccion_gps}</small>}
      <a href={`https://www.google.com/maps?q=${lat},${lon}`}
        target="_blank" rel="noopener noreferrer">Ver ubicación en mapa</a>
    </>}
  </div>;
}
