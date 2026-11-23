import { useCallback, useEffect, useState } from "react";
import { calcularCpf } from "../lib/validacionesOperativas";

/** Resultados estáticos de npm run test:cpf ejecutado durante la compilación. */
export default function ResumenCpf() {
  const [reporte, setReporte] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [actualizacion, setActualizacion] = useState(0);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      const ruta = (import.meta.env.BASE_URL || "/") + "qa/cpf-latest.json";
      const resp = await fetch(ruta + "?v=" + actualizacion, { cache: "no-store" });
      if (!resp.ok) throw new Error("No hay un reporte publicado para esta compilación.");
      const datos = await resp.json();
      if (!Array.isArray(datos.casos) || datos.tipo !== "pruebas_automatizadas_reglas") throw new Error("El formato de reporte CPF es inválido.");
      const resultado = calcularCpf(datos.casos);
      if (resultado.ejecutados !== datos.ejecutados || resultado.aprobados !== datos.aprobados) {
        throw new Error("El recuento de pruebas no coincide con el reporte.");
      }
      setReporte(datos);
    } catch (e) {
      setReporte(null);
      setError(e.message || "No se pudo consultar el reporte CPF.");
    } finally {
      setCargando(false);
    }
  }, [actualizacion]);

  useEffect(() => { void cargar(); }, [cargar]);

  const cpf = reporte ? calcularCpf(reporte.casos) : null;
  return <article className="ro-cpf" aria-label="Porcentaje de pruebas funcionales automatizadas">
    <div className="ro-cpf-head">
      <div><strong>CPF · Pruebas automáticas de reglas funcionales</strong>
        <p>Casos verdaderamente ejecutados durante la compilación de esta versión.</p></div>
      <button type="button" disabled={cargando} onClick={() => setActualizacion(x => x + 1)}>Actualizar CPF</button>
    </div>
    {error && <p role="alert">⚠ {error} · CPF no disponible.</p>}
    {cargando && <p>Consultando reporte automatizado…</p>}
    {reporte && <div className="ro-cpf-body">
      <div className="ro-cpf-main">
        <span>Resultado CPF</span>
        <strong>{cpf.porcentaje === null ? "N/D" : cpf.porcentaje.toFixed(1).replace(".", ",") + " %"}</strong>
        <small>Meta del Word: ≥ 95 % · {cpf.aprobados} aprobados / {cpf.ejecutados} ejecutados · {cpf.fallidos} fallidos</small>
        <small>Fecha: {new Date(reporte.fecha_ejecucion).toLocaleString("es-PE")}</small>
        {reporte.commit && <small>Commit de compilación: {reporte.commit.slice(0, 10)}</small>}
      </div>
      <details className="ro-cpf-casos">
        <summary>Consultar resultados individuales ({reporte.casos.length} casos)</summary>
        <div className="ro-cpf-scroll">
          <table>
            <thead><tr><th>ID</th><th>Grupo</th><th>Regla comprobada</th><th>Resultado</th></tr></thead>
            <tbody>{reporte.casos.map(c => <tr key={c.id}>
              <td>{c.id}</td><td>{c.grupo}</td><td>{c.nombre}</td>
              <td>{c.estado === "aprobado" ? "✓ Aprobado" : "✗ Fallido"}{c.detalle ? " — " + c.detalle : ""}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </details>
      <a href={(import.meta.env.BASE_URL || "/") + "qa/cpf-latest.json"} target="_blank" rel="noreferrer">Abrir evidencia JSON del CPF</a>
    </div>}
    <p className="ro-cpf-aviso">Cobertura limitada: verifica reglas JavaScript compartidas con el frontend. No ejecuta el flujo real completo, ni prueba permisos RLS, Storage, Auth o cargas de fotos en Supabase. La simulación visual no se incluye en este CPF.</p>
  </article>;
}
