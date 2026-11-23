import { useState } from "react";
import ReportesOperativos from "./ReportesOperativos";
import SimuladorKpi from "./SimuladorKpi";
import "./PanelIndicadoresPruebas.css";

/**
 * Unifica indicadores y demostraciones sin mezclar los datos.
 * Ambos submódulos permanecen montados para conservar filtros y avance de la simulación.
 */
export default function PanelIndicadoresPruebas({ onVolver }) {
  const [pestana, setPestana] = useState("reportes");

  return <section className="ip" aria-label="Indicadores y pruebas del sistema">
    <button className="catalogo-volver" type="button" onClick={onVolver}>
      ← Volver a Administración
    </button>
    <header className="ip-heading">
      <h2>Indicadores y pruebas del sistema</h2>
      <p>Consulta el CPF verificado y presenta las simulaciones ilustrativas desde un mismo lugar.</p>
    </header>

    <nav className="ip-tabs" role="tablist" aria-label="Secciones de indicadores y pruebas">
      <button id="ip-tab-reportes" role="tab" type="button"
        aria-controls="ip-panel-reportes" aria-selected={pestana === "reportes"}
        className={pestana === "reportes" ? "activo" : ""}
        onClick={() => setPestana("reportes")}>
        <strong>Reportes y CPF</strong>
        <small>Datos de Supabase + pruebas de reglas ejecutadas</small>
      </button>
      <button id="ip-tab-simulacion" role="tab" type="button"
        aria-controls="ip-panel-simulacion" aria-selected={pestana === "simulacion"}
        className={pestana === "simulacion" ? "activo" : ""}
        onClick={() => setPestana("simulacion")}>
        <strong>Simulación de KPI</strong>
        <small>Escenarios e imágenes ficticios para la exposición</small>
      </button>
    </nav>

    <div className="ip-nota" role="note">
      <strong>{pestana === "reportes" ? "MEDICIONES Y PRUEBAS EJECUTADAS" : "DEMOSTRACIÓN CON DATOS SINTÉTICOS"}</strong>
      <p>{pestana === "reportes"
        ? "Los indicadores operativos usan datos de Supabase; el CPF corresponde exclusivamente a los casos automatizados de reglas que realmente se ejecutaron."
        : "Este recorrido usa imágenes y trabajos ficticios. No modifica Supabase y sus porcentajes no son resultados reales de Force Telecom."}</p>
    </div>

    <div role="tabpanel" id="ip-panel-reportes" aria-labelledby="ip-tab-reportes"
      style={{ display: pestana === "reportes" ? undefined : "none" }}>
      <ReportesOperativos onVolver={onVolver} ocultarVolver />
    </div>
    <div role="tabpanel" id="ip-panel-simulacion" aria-labelledby="ip-tab-simulacion"
      style={{ display: pestana === "simulacion" ? undefined : "none" }}>
      <SimuladorKpi onVolver={onVolver} ocultarVolver />
    </div>
  </section>;
}
