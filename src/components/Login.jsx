import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  const [cargando, setCargando] =
    useState(false);

  const [error, setError] = useState("");

  const iniciarSesion = async (event) => {
    event.preventDefault();

    setCargando(true);
    setError("");

    try {
      const { error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error(
        "Error al iniciar sesión:",
        error
      );

      if (
        error.message ===
        "Invalid login credentials"
      ) {
        setError(
          "Correo o contraseña incorrectos."
        );
      } else {
        setError(
          error.message ||
            "No se pudo iniciar sesión."
        );
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <img src="/logo-force-telecom.webp" alt="Logotipo de Force Telecom" width="78" height="78" />
        </div>

        <p className="login-brand">FORCE TELECOM</p>

        <h1>Force Evidencias</h1>

        <p className="login-description">
          Gestión y control de evidencias
          fotográficas
        </p>

        <form
          className="login-form"
          onSubmit={iniciarSesion}
        >
          <label>
            Correo electrónico

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="correo@ejemplo.com"
              autoComplete="email"
              required
            />
          </label>

          <label>
            Contraseña

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value
                )
              }
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </label>

          {error && (
            <div className="login-error">
              ⚠ {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={cargando}
          >
            {cargando
              ? "Ingresando..."
              : "Iniciar sesión"}
          </button>
        </form>

        <p className="login-footer">
          Acceso exclusivo para personal
          autorizado.
        </p>
      </div>
    </div>
  );
}

export default Login;