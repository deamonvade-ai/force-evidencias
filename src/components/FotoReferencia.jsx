import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./FotoReferencia.css";

/** Vista privada por enlace temporal; las rutas de Storage nunca son URLs públicas. */
export default function FotoReferencia({ ruta, requisitoId, onSubir, onQuitar, subiendo = false, bloqueado = false, soloLectura = false }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    let vigente = true;
    setUrl(""); setError("");
    if (!ruta) return () => { vigente = false; };
    setCargando(true);
    (async () => {
      const { data, error: e } = await supabase.storage
        .from("referencias-evidencias").createSignedUrl(ruta, 900);
      if (!vigente) return;
      if (e) setError(`No se puede visualizar: ${e.message}`);
      else setUrl(data?.signedUrl || "");
      setCargando(false);
    })();
    return () => { vigente = false; };
  }, [ruta]);

  return <div className="p24-referencia">
    <strong>🖼 Fotografía de referencia</strong>
    {cargando && <p>Abriendo imagen privada…</p>}
    {error && <p role="alert" className="p24-error">{error}</p>}
    {url && <a href={url} target="_blank" rel="noreferrer" title="Ampliar imagen de referencia">
      <img src={url} alt="Ejemplo visual del requisito" className="p24-foto" />
      <span className="p24-ayuda">Ampliar ejemplo (enlace válido por 15 minutos)</span>
    </a>}
    {!ruta && <p className="p24-ayuda">Aún no hay imagen de ejemplo.</p>}
    {!soloLectura && <div className="p24-acciones">
      <label className={`p24-selector ${bloqueado ? "p24-bloqueado" : ""}`}>
        {subiendo ? "Subiendo…" : ruta ? "Reemplazar ejemplo" : "Subir ejemplo"}
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={bloqueado}
          aria-label={`Seleccionar foto de referencia para ${requisitoId}`}
          onChange={e => { const f = e.target.files?.[0]; if (f) onSubir?.(f); e.target.value = ""; }} />
      </label>
      {ruta && <button type="button" disabled={bloqueado} onClick={onQuitar}>Quitar ejemplo</button>}
    </div>}
    {!soloLectura && <p className="p24-ayuda">JPG, PNG o WebP · máximo 5 MB · guardado como borrador</p>}
  </div>;
}
