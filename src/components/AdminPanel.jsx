import "./AdminPanel.css";
import { useState } from "react";
import GestionUbicaciones from "./GestionUbicaciones";
import GestionTiposProyecto from "./GestionTiposProyecto";
import GestionEtapasEvidencias from "./GestionEtapasEvidencias";

const modulos = [
  { icono: "🗺️", titulo: "Áreas, zonas y sitios", descripcion: "Organización operativa, zonas geográficas e identificadores de sitio.", paso: "21" },
  { icono: "📁", titulo: "Tipos de proyecto", descripcion: "Plantillas de proyectos autorizadas por Force Telecom.", paso: "22" },
  { icono: "📷", titulo: "Etapas y evidencias", descripcion: "Instrucciones, cantidades de fotografías y requisitos obligatorios.", paso: "23" },
  { icono: "🖼️", titulo: "Fotografías de ejemplo", descripcion: "Imágenes de referencia para orientar a los técnicos.", paso: "24" },
  { icono: "📝", titulo: "Borradores y publicación", descripcion: "Validar cambios antes de aplicarlos a nuevos trabajos.", paso: "25" },
  { icono: "👷", titulo: "Asignaciones", descripcion: "Asignación de trabajos y seguimiento por técnico.", paso: "26" },
  { icono: "✅", titulo: "Revisión avanzada", descripcion: "Observaciones, correcciones y requisitos no aplicables.", paso: "27" },
  { icono: "📍", titulo: "Registro de visitas", descripcion: "Check-in, check-out y trazabilidad de las visitas.", paso: "28" },
  { icono: "📊", titulo: "Historial y reportes", descripcion: "Registro de cambios y seguimiento de resultados.", paso: "29" },
];

export default function AdminPanel({ nombreSupervisor, onVolver, onCerrarSesion }) {
  const [seccion, setSeccion] = useState("inicio");
  if (seccion === "ubicaciones") return (
    <div className="app admin-page"><header className="topbar admin-topbar"><button type="button" className="back-button" onClick={() => setSeccion("inicio")}>←</button><div className="admin-header-title"><p className="brand-small">FORCE TELECOM</p><h1>Administración</h1></div></header><main className="content admin-content"><GestionUbicaciones onVolver={() => setSeccion("inicio")} /></main></div>
  );
  if (seccion === "tipos") return (
    <div className="app admin-page"><header className="topbar admin-topbar"><button type="button" className="back-button" onClick={() => setSeccion("inicio")}>←</button><div className="admin-header-title"><p className="brand-small">FORCE TELECOM</p><h1>Administración</h1></div></header><main className="content admin-content"><GestionTiposProyecto onVolver={() => setSeccion("inicio")} /></main></div>
  );
  if (seccion === "etapas") return (
    <div className="app admin-page"><header className="topbar admin-topbar"><button type="button" className="back-button" onClick={() => setSeccion("inicio")}>←</button><div className="admin-header-title"><p className="brand-small">FORCE TELECOM</p><h1>Administración</h1></div></header><main className="content admin-content"><GestionEtapasEvidencias onVolver={() => setSeccion("inicio")} /></main></div>
  );
  return (
    <div className="app admin-page">
      <header className="topbar admin-topbar">
        <button type="button" className="back-button" onClick={onVolver} aria-label="Volver a supervisión">←</button>
        <div className="admin-header-title">
          <p className="brand-small">FORCE TELECOM</p>
          <h1>Administración</h1>
        </div>
        <span className="admin-header-icon" aria-hidden="true">⚙️</span>
      </header>

      <main className="content admin-content">
        <section className="admin-intro">
          <span className="admin-eyebrow">PANEL DE SUPERVISOR</span>
          <h2>Configuración del sistema</h2>
          <p>Hola, {nombreSupervisor}. Desde aquí organizaremos los requisitos y procesos de Force Telecom sin tener que editar el código.</p>
        </section>

        <section className="admin-current">
          <div className="admin-current-icon" aria-hidden="true">🛡️</div>
          <div>
            <strong>Supervisión activa</strong>
            <p>La revisión de trabajos y fotografías continúa disponible en tu panel habitual.</p>
            <button type="button" className="admin-return-link" onClick={onVolver}>Volver a revisar trabajos →</button>
          </div>
        </section>

        <section aria-labelledby="admin-modules-title">
          <div className="admin-section-heading">
            <h3 id="admin-modules-title">Módulos planificados</h3>
            <span>{modulos.length} módulos</span>
          </div>
          <div className="admin-grid">
            {modulos.map((modulo) => (
              <article className="admin-module" key={modulo.paso}>
                <div className="admin-module-top">
                  <span className="admin-module-icon" aria-hidden="true">{modulo.icono}</span>
                  <span className="admin-module-status">Paso {modulo.paso}</span>
                </div>
                <h4>{modulo.titulo}</h4>
                <p>{modulo.descripcion}</p>
                {["21", "22", "23"].includes(modulo.paso) ? <button type="button" className="admin-entry-button" onClick={() => setSeccion(modulo.paso === "21" ? "ubicaciones" : modulo.paso === "22" ? "tipos" : "etapas")}>Administrar →</button> : <span className="admin-module-pending">Próximamente</span>}
              </article>
            ))}
          </div>
        </section>

        <section className="admin-note">
          <strong>Cómo se publicarán los cambios</strong>
          <p>Las futuras configuraciones pasarán por borrador, vista previa y publicación. Los requisitos oficiales se agregarán cuando la empresa los confirme.</p>
        </section>
        <button type="button" className="logout-button" onClick={onCerrarSesion}>Cerrar sesión</button>
      </main>
    </div>
  );
}
