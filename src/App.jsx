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
    inicializarSesion();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_OUT" || !session) {
          setUsuario(null);
          setPerfil(null);
          setCargando(false);
          return;
        }

        if (
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED" ||
          event === "INITIAL_SESSION"
        ) {
          const user = session.user;

          setUsuario(user);

          await cargarPerfil(user.id);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const inicializarSesion = async () => {
    setCargando(true);

    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      if (!session) {
        setUsuario(null);
        setPerfil(null);
        return;
      }

      setUsuario(session.user);

      await cargarPerfil(session.user.id);
    } catch (error) {
      console.error("Error al iniciar sesión:", error);

      setUsuario(null);
      setPerfil(null);
    } finally {
      setCargando(false);
    }
  };

  const cargarPerfil = async (usuarioId) => {
    setErrorPerfil("");

    try {
      const { data, error } = await supabase
        .from("perfiles")
        .select("id,nombre_completo,rol,activo")
        .eq("id", usuarioId)
        .single();

      if (error) {
        throw error;
      }

      if (!data.activo) {
        await supabase.auth.signOut();

        throw new Error(
          "Esta cuenta se encuentra desactivada."
        );
      }

      setPerfil(data);
    } catch (error) {
      console.error("Error al cargar perfil:", error);

      setPerfil(null);

      setErrorPerfil(
        error.message ||
          "No se pudo cargar el perfil del usuario."
      );
    }
  };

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