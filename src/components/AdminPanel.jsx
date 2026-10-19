import { useState } from "react";
import "./AdminPanel.css";
import GestionUbicaciones from "./GestionUbicaciones";
import GestionTiposProyecto from "./GestionTiposProyecto";
import GestionEtapasEvidencias from "./GestionEtapasEvidencias";

const configuracion = [
  { id: "ubicaciones", icono: "🗺️", titulo: "Áreas, zonas y sitios", descripcion: "Gestionar ubicaciones, sectores y sitios técnicos.", accion: "Administrar ubicaciones" },
  { id: "tipos", icono: "📁", titulo: "Tipos de proyecto", descripcion: "Crear, editar y archivar tipos de trabajo.", accion: "Gestionar proyectos" },
  { id: "etapas", icono: "📋", titulo: "Plantillas de evidencias", descripcion: "Etapas, fotos de ejemplo, borradores y versiones publicadas.", accion: "Editar plantillas" },
];

const supervision = [
  { id: "asignaciones", icono: "👷", titulo: "Asignación de checklists", descripcion: "Asignar versiones publicadas a trabajos desde Supervisión.", accion: "Ir a Supervisión" },
  { id: "revision", icono: "✅", titulo: "Revisión de evidencias", descripcion: "Aprobar, observar, corregir y cerrar trabajos desde Supervisión.", accion: "Ir a Supervisión" },
];

const pendientes = [
  { id: "trabajos", icono: "🧰", titulo: "Crear y asignar trabajos", descripcion: "Registro de nuevos trabajos y asignación a técnicos (Paso 26)." },
  { id: "visitas", icono: "📍", titulo: "Registro de visitas", descripcion: "Check-in, check-out y control de asistencia en sitio." },
  { id: "reportes", icono: "📊", titulo: "Reportes generales", descripcion: "Indicadores operativos y exportación de resultados." },
];

export default function AdminPanel({ nombreSupervisor, onVolver, onCerrarSesion }) {
  const [seccion, setSeccion] = useState("inicio");

  const volverInicio = () => setSeccion("inicio");
  const administrar = {
    ubicaciones: GestionUbicaciones,
    tipos: GestionTiposProyecto,
    etapas: GestionEtapasEvidencias,
  };
  const Componente = administrar[seccion];

  return (
    <div className="app admin-page">
      <header className="topbar admin-topbar">
        <button type="button" className="back-button" onClick={Componente ? volverInicio : onVolver} aria-label={Componente ? "Volver a Administración" : "Volver a Supervisión"}>←</button>
        <div className="admin-header-title">
          <p className="brand-small">FORCE TELECOM</p>
          <h1>{Componente ? "Administración" : "Panel administrativo"}</h1>
        </div>
        <span className="admin-header-icon" aria-hidden="true">⚙️</span>
      </header>

      <main className="content admin-content">
        {Componente ? (
          <Componente onVolver={volverInicio} />
        ) : (
          <>
            <section className="admin-intro">
              <span className="admin-eyebrow">PANEL DE SUPERVISOR</span>
              <h2>Gestión y control de operaciones</h2>
              <p>Hola, {nombreSupervisor || "Supervisor"}. Administra los catálogos y las plantillas de evidencias sin modificar el código.</p>
            </section>

            <section className="admin-current">
              <div className="admin-current-icon" aria-hidden="true">🛡️</div>
              <div>
                <strong>Supervisión de trabajos</strong>
                <p>Las asignaciones de versiones, revisiones de fotografías y cierres se realizan desde el panel de Supervisión.</p>
                <button type="button" className="admin-return-link" onClick={onVolver}>Volver a revisar trabajos →</button>
              </div>
            </section>

            <section className="admin-section" aria-labelledby="admin-configuracion">
              <div className="admin-section-heading"><h3 id="admin-configuracion">Administración</h3><span>3 herramientas</span></div>
              <div className="admin-grid">
                {configuracion.map((item) => (
                  <article className="admin-module" key={item.id}>
                    <div className="admin-module-top"><span className="admin-module-icon" aria-hidden="true">{item.icono}</span></div>
                    <h4>{item.titulo}</h4><p>{item.descripcion}</p>
                    <button type="button" className="admin-entry-button" onClick={() => setSeccion(item.id)}>{item.accion} →</button>
                  </article>
                ))}
              </div>
            </section>

            <section className="admin-section" aria-labelledby="admin-supervision">
              <div className="admin-section-heading"><h3 id="admin-supervision">Supervisión</h3><span>Funciones disponibles</span></div>
              <div className="admin-grid">
                {supervision.map((item) => (
                  <article className="admin-module" key={item.id}>
                    <div className="admin-module-top"><span className="admin-module-icon" aria-hidden="true">{item.icono}</span></div>
                    <h4>{item.titulo}</h4><p>{item.descripcion}</p>
                    <button type="button" className="admin-entry-button admin-entry-secondary" onClick={onVolver}>{item.accion} →</button>
                  </article>
                ))}
              </div>
            </section>

            <section className="admin-section" aria-labelledby="admin-futuro">
              <div className="admin-section-heading"><h3 id="admin-futuro">Próximas funciones</h3><span>En desarrollo</span></div>
              <div className="admin-grid">
                {pendientes.map((item) => (
                  <article className="admin-module admin-module-future" key={item.id}>
                    <div className="admin-module-top"><span className="admin-module-icon" aria-hidden="true">{item.icono}</span></div>
                    <h4>{item.titulo}</h4><p>{item.descripcion}</p>
                    <span className="admin-module-pending">Próximamente</span>
                  </article>
                ))}
              </div>
            </section>

            <section className="admin-note"><strong>Publicación controlada</strong><p>Los checklists se editan como borradores, se previsualizan y se publican por versión. Los trabajos ya asignados conservan su versión.</p></section>
            <button type="button" className="logout-button" onClick={onCerrarSesion}>Cerrar sesión</button>
          </>
        )}
      </main>
    </div>
  );
}
