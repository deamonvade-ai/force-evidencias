import { useEffect, useMemo, useState } from "react";
import "./SimuladorKpi.css";

// El simulador es deliberadamente local: no consulta ni escribe en Supabase.
// No se debe utilizar como evidencia de una intervención real ni como postest.
const ETAPAS = [
  "Crear dos trabajos de demostración",
  "Asignar técnico, sitio ficticio y checklist de tres fotos",
  "Cargar automáticamente seis imágenes ilustrativas",
  "Enviar los dos trabajos a primera revisión",
  "Supervisor aprueba el primero y observa una foto del segundo",
  "Técnico sustituye la foto observada y conserva el historial",
  "Técnico reenvía; supervisor aprueba la corrección",
  "Finalizar ambos trabajos y calcular indicadores simulados",
];

const fotos = [
  { ruta: "/demo-kpi/switch-simulacion.svg", alt: "Switch ficticio" },
  { ruta: "/demo-kpi/fibra-simulacion.svg", alt: "Conexiones de fibra ficticias" },
  { ruta: "/demo-kpi/optico-simulacion.svg", alt: "Transceptor ficticio" },
];

const estadosA = ["Creado", "Asignado", "3 fotos cargadas", "Enviado", "3 aprobadas", "3 aprobadas", "3 aprobadas", "Finalizado"];
const estadosB = ["Creado", "Asignado", "3 fotos cargadas", "Enviado", "2 aprobadas · 1 observada", "Corregido · historial 1", "3 aprobadas", "Finalizado"];

function resultadoKpis(paso) {
  if (paso < 7) return null;
  // Dos primeros envíos con 3/3 fotos; duraciones ficticias de 1 h y 3 h.
  // Primeras revisiones: 3 aprobaciones + 2 aprobaciones + 1 observación.
  return [
    { codigo: "PCE", nombre: "Completitud al primer envío", valor: "100 %", formula: "2/2 requisitos obligatorios cubiertos" },
    { codigo: "TPR", nombre: "Tiempo de primera revisión", valor: "2,00 h", formula: "Promedio de duraciones ficticias: 1 h y 3 h" },
    { codigo: "PEV", nombre: "Validadas en primera revisión", valor: "83,3 %", formula: "5/6 fotografías inicialmente aprobadas" },
    { codigo: "CPF", nombre: "Pruebas funcionales aprobadas", valor: "N/D", formula: "Una simulación guionizada no acredita pruebas funcionales" },
    { codigo: "PTSR", nombre: "Trabajos sin reproceso", valor: "50,0 %", formula: "1/2 trabajos sin observaciones en primera revisión" },
  ];
}

function Foto({ ruta, alt, estado, numero }) {
  return <figure className="skpi-foto">
    <img src={ruta} alt={alt} loading="lazy" />
    <figcaption>Foto {numero} · {estado}</figcaption>
  </figure>;
}

export default function SimuladorKpi({ onVolver, ocultarVolver = false }) {
  const [paso, setPaso] = useState(-1);
  const [ejecutando, setEjecutando] = useState(false);
  const [velocidad, setVelocidad] = useState(900);

  useEffect(() => {
    if (!ejecutando) return undefined;
    const id = window.setInterval(() => {
      setPaso(anterior => {
        if (anterior >= ETAPAS.length - 1) return anterior;
        return anterior + 1;
      });
    }, velocidad);
    return () => window.clearInterval(id);
  }, [ejecutando, velocidad]);

  useEffect(() => {
    if (paso === ETAPAS.length - 1) setEjecutando(false);
  }, [paso]);

  const terminado = paso === ETAPAS.length - 1;
  const datos = useMemo(() => resultadoKpis(paso), [paso]);

  function ejecutar() {
    setPaso(-1);
    setEjecutando(true);
  }
  function reiniciar() {
    setEjecutando(false);
    setPaso(-1);
  }

  return <section className="skpi" aria-label="Simulador local de KPI">
    {!ocultarVolver && <button type="button" className="catalogo-volver" onClick={onVolver}>← Volver a Administración</button>}
    <div className="skpi-banner" role="note">
      <strong>SIMULACIÓN — DATOS FICTICIOS</strong>
      <p>Esta demostración automatizada NO crea trabajos ni carga archivos en Supabase. Las imágenes son ilustraciones creadas para el piloto. Los KPI resultantes son ejemplos matemáticos, NO indicadores reales de Force Telecom ni prueba de mejora pretest/postest.</p>
    </div>
    <header className="skpi-intro">
      <div><h2>Simulador automático de evidencias y KPI</h2><p>Recorre una carga, revisión, observación, corrección y cierre sin cambiar de usuario.</p></div>
      <div className="skpi-botones">
        <button type="button" onClick={ejecutar} disabled={ejecutando}>{ejecutando ? "Ejecutando…" : terminado ? "Repetir demostración" : "Ejecutar demostración"}</button>
        <button type="button" className="skpi-secondary" onClick={reiniciar}>Reiniciar</button>
      </div>
    </header>
    <label className="skpi-velocidad">Velocidad de presentación
      <select value={velocidad} onChange={e => setVelocidad(Number(e.target.value))} disabled={ejecutando}>
        <option value={550}>Rápida</option>
        <option value={900}>Normal</option>
        <option value={1800}>Lenta</option>
      </select>
    </label>
    <div className="skpi-progress" aria-label="Progreso de la demostración">
      <div style={{ width: ((paso + 1) / ETAPAS.length * 100) + "%" }} />
    </div>
    <p className="skpi-stage" aria-live="polite">{paso < 0 ? "Pulsa Ejecutar demostración para iniciar." : ETAPAS[paso]}</p>

    <div className="skpi-steps">
      {ETAPAS.map((etapa, i) => <div key={etapa} className={i <= paso ? "skpi-done" : ""}>
        <span>{i < paso ? "✓" : i === paso ? "●" : i + 1}</span>
        <small>{etapa}</small>
      </div>)}
    </div>

    {paso >= 0 && <div className="skpi-trabajos">
      <article className="skpi-trabajo">
        <div className="skpi-work-head"><div><strong>SIM-KPI-001</strong><small>Proyecto ficticio de instalación de redes</small></div><span>{estadosA[paso]}</span></div>
        {paso >= 2 && <div className="skpi-fotos">
          {fotos.map((f, i) => <Foto key={f.ruta} ruta={f.ruta} alt={f.alt}
            numero={i + 1} estado={paso < 4 ? "Pendiente" : "Aprobada"} />)}
        </div>}
        {paso >= 4 && <p className="skpi-result">✓ Primera revisión: tres fotografías aprobadas, sin observaciones.</p>}
      </article>
      <article className="skpi-trabajo">
        <div className="skpi-work-head"><div><strong>SIM-KPI-002</strong><small>Proyecto ficticio de energizado y conexiones</small></div><span>{estadosB[paso]}</span></div>
        {paso >= 2 && <div className="skpi-fotos">
          {fotos.map((f, i) => <Foto key={f.ruta}
            ruta={paso >= 5 && i === 0 ? "/demo-kpi/corregida-simulacion.svg" : f.ruta}
            alt={paso >= 5 && i === 0 ? "Fotografía corregida ficticia" : f.alt}
            numero={i + 1}
            estado={paso < 4 ? "Pendiente" : i === 0 && paso === 4 ? "Observada" : i === 0 && paso < 6 ? "Corregida · pendiente" : "Aprobada"} />)}
        </div>}
        {paso >= 4 && <p className="skpi-observacion">Observación ficticia: «Repetir Foto 1 con los conectores claramente visibles».</p>}
        {paso >= 5 && <details><summary>Historial simulado de corrección (1)</summary><p>La primera imagen se reemplazó por una ilustración más clara y se conservó su referencia en este escenario ficticio.</p><img className="skpi-anterior" src="/demo-kpi/switch-simulacion.svg" alt="Versión simulada anterior" /></details>}
      </article>
    </div>}

    {datos && <section className="skpi-kpis">
      <h3>KPI calculados con datos sintéticos</h3>
      <div className="skpi-kpi-grid">{datos.map(k => <article key={k.codigo}>
        <span>{k.codigo}</span><h4>{k.nombre}</h4><strong>{k.valor}</strong><p>{k.formula}</p>
      </article>)}</div>
      <p className="skpi-banner">Estos porcentajes solo ilustran el cálculo con dos trabajos inventados. El CPF queda sin evaluar. Para tu informe académico usa las mediciones reales y conserva la simulación únicamente como demostración de la lógica.</p>
    </section>}
  </section>;
}
