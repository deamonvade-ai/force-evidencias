/** Acceso global a cierre de sesión, visible sin desplazarse por la pantalla. */
export default function SesionHeader({ iniciales, onCerrarSesion }) {
  return (
    <div className="sesion-header">
      {iniciales && (
        <span className="sesion-header-avatar" aria-hidden="true">{iniciales}</span>
      )}
      <button
        type="button"
        className="sesion-header-salir"
        onClick={onCerrarSesion}
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
      >
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
        <span className="sesion-header-texto">Cerrar sesión</span>
        <span className="sesion-header-corto">Salir</span>
      </button>
    </div>
  );
}
