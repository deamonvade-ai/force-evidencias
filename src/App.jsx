import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import Login from "./components/Login";
import Sistema from "./Sistema";
import "./App.css";

function App() {
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [errorPerfil, setErrorPerfil] = useState("");

  useEffect(() => {
    let vigente = true;
    let solicitudActual = 0;
    let usuarioSesionId = null;

    // Ejecutar consultas fuera del callback de Auth evita bloquear los eventos
    // de Supabase y descarta respuestas de sesiones anteriores.
    const cargarPerfil = async (usuarioId, solicitud) => {
      try {
        const { data, error } = await supabase
          .from("perfiles")
          .select("id,nombre_completo,rol,activo")
          .eq("id", usuarioId)
          .single();

        if (error) throw error;
        if (!data?.activo) {
          throw new Error("Esta cuenta se encuentra desactivada.");
        }
        if (data.rol !== "tecnico" && data.rol !== "supervisor") {
          throw new Error("El usuario no tiene un rol válido.");
        }

        if (vigente && solicitud === solicitudActual) {
          setPerfil(data);
        }
      } catch (error) {
        if (vigente && solicitud === solicitudActual) {
          console.error("Error al cargar perfil:", error);
          setPerfil(null);
          setErrorPerfil(
            error.message || "No se pudo cargar el perfil del usuario."
          );
        }
      } finally {
        if (vigente && solicitud === solicitudActual) {
          setCargando(false);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!vigente) return;

      if (event === "SIGNED_OUT" || !session) {
        usuarioSesionId = null;
        solicitudActual += 1;
        setUsuario(null);
        setPerfil(null);
        setErrorPerfil("");
        setCargando(false);
        return;
      }

      if (
        event === "INITIAL_SESSION" ||
        event === "SIGNED_IN" ||
        event === "USER_UPDATED"
      ) {
        const mismoUsuario = usuarioSesionId === session.user.id;
        // Supabase puede volver a emitir SIGNED_IN al recuperar el foco.
        // No desmontar Sistema: hacerlo restablece la navegación al inicio.
        if (mismoUsuario && event !== "USER_UPDATED") return;

        usuarioSesionId = session.user.id;
        const solicitud = ++solicitudActual;

        if (!mismoUsuario) {
          setUsuario(session.user);
          setPerfil(null);
          setErrorPerfil("");
          setCargando(true);
        }

        // USER_UPDATED actualiza el perfil sin ocultar la pantalla actual.
        // Nunca esperar una consulta de Supabase dentro de onAuthStateChange.
        setTimeout(() => {
          if (vigente && solicitud === solicitudActual) {
            void cargarPerfil(session.user.id, solicitud);
          }
        }, 0);
      }
      // TOKEN_REFRESHED conserva el perfil ya cargado.
    });

    return () => {
      vigente = false;
      solicitudActual += 1;
      subscription.unsubscribe();
    };
  }, []);

  const cerrarSesion = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error(
        "Error al cerrar sesión:",
        error
      );
    }

    setUsuario(null);
    setPerfil(null);
  };

  if (cargando) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" />

        <p>Cargando Force Evidencias...</p>
      </div>
    );
  }

  if (!usuario) {
    return <Login />;
  }

  if (!perfil) {
    return (
      <div className="auth-loading">
        <div className="auth-error-card">
          <h2>No se pudo acceder</h2>

          <p>
            {errorPerfil ||
              "Tu usuario no tiene un perfil asignado."}
          </p>

          <button onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <Sistema
      usuario={usuario}
      perfil={perfil}
      cerrarSesion={cerrarSesion}
    />
  );
}

export default App;