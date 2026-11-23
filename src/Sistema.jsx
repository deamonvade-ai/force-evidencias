import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import AdminPanel from "./components/AdminPanel";
import AsignarChecklist from "./components/AsignarChecklist";
import GestionFotosDinamicas from "./components/GestionFotosDinamicas";
import RevisionFotosDinamicas from "./components/RevisionFotosDinamicas";
import VisitasTrabajo from "./components/VisitasTrabajo";
import "./components/AdminPanel.css";

const evidenciasPowerOn = [
  {
    etapa: "Antes del energizado",
    items: [
      {
        id: "antes-olt",
        titulo: "Foto de OLT MA5800-X15",
        descripcion:
          "Tomar una fotografía frontal de la OLT Huawei MA5800-X15 antes del energizado.",
        recomendaciones: [
          "El equipo debe visualizarse completamente.",
          "Evitar fotografías movidas o borrosas.",
          "La imagen debe tener buena iluminación.",
          "El modelo del equipo debe ser visible cuando sea posible.",
        ],
      },
    ],
  },

  {
    etapa: "Instalación del cableado de energía",
    items: [
      {
        id: "cableado-ab-original",
        titulo:
          "Recorrido Fuente A y Fuente B - foto sin editar",
        descripcion:
          "Fotografiar el recorrido completo del cableado de energía desde el punto de origen hasta la OLT.",
        recomendaciones: [
          "Mostrar claramente el recorrido del cable.",
          "Evitar obstrucciones.",
          "La imagen debe permitir identificar Fuente A y Fuente B.",
        ],
      },
      {
        id: "cableado-ab-editada",
        titulo:
          "Recorrido Fuente A y Fuente B - foto editada",
        descripcion:
          "Tomar o seleccionar la fotografía del recorrido y señalar visualmente el trayecto de las fuentes A y B.",
        recomendaciones: [
          "El recorrido debe quedar claramente señalado.",
          "No ocultar componentes importantes de la instalación.",
        ],
      },
      {
        id: "tierra-original",
        titulo:
          "Recorrido de puesta a tierra - foto sin editar",
        descripcion:
          "Fotografiar el recorrido del cable de puesta a tierra desde la OLT hasta la barra GND.",
        recomendaciones: [
          "Mostrar el recorrido completo.",
          "Incluir la conexión en la OLT y la barra GND cuando sea posible.",
        ],
      },
      {
        id: "tierra-editada",
        titulo:
          "Recorrido de puesta a tierra - foto editada",
        descripcion:
          "Fotografiar y señalar el recorrido del cable de puesta a tierra.",
        recomendaciones: [
          "Marcar claramente el recorrido.",
          "Mantener visible la instalación original.",
        ],
      },
    ],
  },

  {
    etapa: "Etiquetado",
    items: [
      {
        id: "etiqueta-a-olt",
        titulo: "Fuente A - lado OLT",
        descripcion:
          "Fotografiar la etiqueta de la Fuente A en el lado de conexión de la OLT.",
        recomendaciones: [
          "La etiqueta debe ser completamente legible.",
          "Evitar reflejos.",
          "Enfocar directamente la identificación.",
        ],
      },
      {
        id: "etiqueta-b-olt",
        titulo: "Fuente B - lado OLT",
        descripcion:
          "Fotografiar la etiqueta de la Fuente B en el lado de conexión de la OLT.",
        recomendaciones: [
          "La etiqueta debe ser legible.",
          "Mantener el enfoque sobre el cable y su identificación.",
        ],
      },
      {
        id: "etiqueta-a-tablero",
        titulo:
          "Fuente A - lado Tablero / Rectificador",
        descripcion:
          "Fotografiar la etiqueta correspondiente a Fuente A en el tablero o rectificador.",
        recomendaciones: [
          "La identificación debe ser visible y legible.",
        ],
      },
      {
        id: "etiqueta-b-tablero",
        titulo:
          "Fuente B - lado Tablero / Rectificador",
        descripcion:
          "Fotografiar la etiqueta correspondiente a Fuente B en el tablero o rectificador.",
        recomendaciones: [
          "La identificación debe ser visible y legible.",
        ],
      },
      {
        id: "etiqueta-tierra-olt",
        titulo: "Puesta a tierra - lado OLT",
        descripcion:
          "Fotografiar la identificación del cable de puesta a tierra en el lado OLT.",
        recomendaciones: [
          "La etiqueta y conexión deben verse claramente.",
        ],
      },
      {
        id: "etiqueta-tierra-gnd",
        titulo: "Puesta a tierra - lado GND",
        descripcion:
          "Fotografiar la identificación del cable de puesta a tierra en la barra GND.",
        recomendaciones: [
          "Mostrar claramente la etiqueta y punto de conexión.",
        ],
      },
    ],
  },

  {
    etapa: "Mediciones antes del energizado",
    items: [
      {
        id: "antes-corriente-a",
        titulo:
          "Corriente en Tablero DC - Fuente A",
        descripcion:
          "Registrar mediante fotografía la medición de corriente correspondiente a Fuente A antes del energizado.",
        recomendaciones: [
          "El valor del instrumento debe ser legible.",
          "Evitar movimiento durante la captura.",
        ],
      },
      {
        id: "antes-corriente-b",
        titulo:
          "Corriente en Tablero DC - Fuente B",
        descripcion:
          "Registrar mediante fotografía la medición de corriente correspondiente a Fuente B antes del energizado.",
        recomendaciones: [
          "El valor del instrumento debe ser claramente visible.",
        ],
      },
    ],
  },

  {
    etapa: "Después del energizado",
    items: [
      {
        id: "despues-tablero-corriente-a",
        titulo:
          "Corriente en Tablero DC - Fuente A",
        descripcion:
          "Registrar la corriente de Fuente A después del energizado.",
        recomendaciones: [
          "El valor mostrado debe ser legible.",
        ],
      },
      {
        id: "despues-tablero-corriente-b",
        titulo:
          "Corriente en Tablero DC - Fuente B",
        descripcion:
          "Registrar la corriente de Fuente B después del energizado.",
        recomendaciones: [
          "El valor mostrado debe ser legible.",
        ],
      },
      {
        id: "voltaje-olt-a",
        titulo: "Voltaje DC OLT - Fuente A",
        descripcion:
          "Fotografiar la medición de voltaje DC correspondiente a Fuente A.",
        recomendaciones: [
          "Mostrar claramente el valor del multímetro.",
        ],
      },
      {
        id: "voltaje-olt-b",
        titulo: "Voltaje DC OLT - Fuente B",
        descripcion:
          "Fotografiar la medición de voltaje DC correspondiente a Fuente B.",
        recomendaciones: [
          "Mostrar claramente el valor del multímetro.",
        ],
      },
      {
        id: "corriente-olt-a",
        titulo: "Corriente DC OLT - Fuente A",
        descripcion:
          "Fotografiar la medición de corriente DC correspondiente a Fuente A.",
        recomendaciones: [
          "Mantener el instrumento enfocado.",
        ],
      },
      {
        id: "corriente-olt-b",
        titulo: "Corriente DC OLT - Fuente B",
        descripcion:
          "Fotografiar la medición de corriente DC correspondiente a Fuente B.",
        recomendaciones: [
          "Mantener el instrumento enfocado.",
        ],
      },
      {
        id: "olt-energizada",
        titulo:
          "Foto frontal de OLT energizada",
        descripcion:
          "Tomar una fotografía frontal de la OLT energizada mostrando los indicadores LED en operación normal.",
        recomendaciones: [
          "La OLT debe verse completa.",
          "Los LED deben poder identificarse.",
          "Evitar sobreexposición.",
        ],
      },
      {
        id: "tablero-energizado-a",
        titulo:
          "Tablero / Rectificador energizado - Fuente A",
        descripcion:
          "Fotografiar el tablero o rectificador luego del energizado correspondiente a Fuente A.",
        recomendaciones: [
          "Mostrar claramente el estado de operación.",
        ],
      },
      {
        id: "tablero-energizado-b",
        titulo:
          "Tablero / Rectificador energizado - Fuente B",
        descripcion:
          "Fotografiar el tablero o rectificador luego del energizado correspondiente a Fuente B.",
        recomendaciones: [
          "Mostrar claramente el estado de operación.",
        ],
      },
    ],
  },

  {
    etapa: "Pruebas de redundancia",
    items: [
      {
        id: "redundancia-fuente-a",
        titulo:
          "Operación solo con Fuente A - foto de ambas fuentes",
        descripcion:
          "Registrar evidencia del equipo funcionando únicamente con Fuente A.",
        recomendaciones: [
          "La evidencia debe permitir comprobar el estado de ambas fuentes.",
        ],
      },
      {
        id: "redundancia-voltaje-a",
        titulo: "Voltaje DC solo lado A",
        descripcion:
          "Registrar mediante fotografía la medición de voltaje durante la prueba únicamente con Fuente A.",
        recomendaciones: [
          "El valor debe ser legible.",
        ],
      },
      {
        id: "redundancia-corriente-a",
        titulo: "Corriente DC solo lado A",
        descripcion:
          "Registrar mediante fotografía la medición de corriente durante la prueba únicamente con Fuente A.",
        recomendaciones: [
          "El valor debe ser legible.",
        ],
      },
      {
        id: "redundancia-fuente-b",
        titulo:
          "Operación solo con Fuente B - foto de ambas fuentes",
        descripcion:
          "Registrar evidencia del equipo funcionando únicamente con Fuente B.",
        recomendaciones: [
          "La evidencia debe permitir comprobar el estado de ambas fuentes.",
        ],
      },
      {
        id: "redundancia-voltaje-b",
        titulo: "Voltaje DC solo lado B",
        descripcion:
          "Registrar mediante fotografía la medición de voltaje durante la prueba únicamente con Fuente B.",
        recomendaciones: [
          "El valor debe ser legible.",
        ],
      },
      {
        id: "redundancia-corriente-b",
        titulo: "Corriente DC solo lado B",
        descripcion:
          "Registrar mediante fotografía la medición de corriente durante la prueba únicamente con Fuente B.",
        recomendaciones: [
          "El valor debe ser legible.",
        ],
      },
    ],
  },
];

const totalEvidencias = evidenciasPowerOn.reduce(
  (total, grupo) => total + grupo.items.length,
  0
);

function Sistema({
  usuario,
  perfil,
  cerrarSesion,
}) {
  const modo = perfil.rol;

  const [pantalla, setPantalla] = useState(
    modo === "supervisor"
      ? "supervisor"
      : "inicio"
  );

  const [trabajos, setTrabajos] =
    useState([]);

  const [versionTrabajo, setVersionTrabajo] = useState(null);
  const [cargandoVersion, setCargandoVersion] = useState(false);
  const [resumenDinamico, setResumenDinamico] = useState({ total: 0, estado: "borrador" });
  const actualizarResumenDinamico = useCallback((resumen) => setResumenDinamico(resumen), []);

  const [
    trabajoSeleccionado,
    setTrabajoSeleccionado,
  ] = useState(null);

  const [
    evidenciasCompletadas,
    setEvidenciasCompletadas,
  ] = useState({});

  const [
    evidenciaSeleccionada,
    setEvidenciaSeleccionada,
  ] = useState(null);

  const [
    fotoSeleccionada,
    setFotoSeleccionada,
  ] = useState(null);

  const [fotoPreview, setFotoPreview] =
    useState(null);

  const [
    miniaturaBlob,
    setMiniaturaBlob,
  ] = useState(null);

  const [
    miniaturaPreview,
    setMiniaturaPreview,
  ] = useState(null);

  const [
    datosMiniatura,
    setDatosMiniatura,
  ] = useState(null);

  const [analizando, setAnalizando] =
    useState(false);

  const [
    resultadoCalidad,
    setResultadoCalidad,
  ] = useState(null);

  const [registrando, setRegistrando] =
    useState(false);

  const [guardando, setGuardando] =
    useState(false);

  const [
    registroEvidencia,
    setRegistroEvidencia,
  ] = useState(null);

  const [errorGPS, setErrorGPS] =
    useState("");

  const [
    errorSupabase,
    setErrorSupabase,
  ] = useState("");

  const [cargando, setCargando] =
    useState(true);

  const [
    evidenciaSupervisor,
    setEvidenciaSupervisor,
  ] = useState(null);

  const [
    urlSupervisor,
    setUrlSupervisor,
  ] = useState(null);

  const [
    cargandoSupervisor,
    setCargandoSupervisor,
  ] = useState(false);

  const numeroCompletadas =
    Object.keys(
      evidenciasCompletadas
    ).length;

  const numeroPendientes =
    totalEvidencias -
    numeroCompletadas;

  const numeroAprobadas =
    Object.values(
      evidenciasCompletadas
    ).filter(
      (evidencia) =>
        evidencia.estado ===
        "aprobada"
    ).length;

  const numeroObservadas =
    Object.values(
      evidenciasCompletadas
    ).filter(
      (evidencia) =>
        evidencia.estado ===
        "observada"
    ).length;

  const porcentaje =
    totalEvidencias > 0
      ? Math.round(
          (numeroCompletadas /
            totalEvidencias) *
            100
        )
      : 0;

  const iniciales = useMemo(() => {
    return perfil.nombre_completo
      .split(" ")
      .filter(Boolean)
      .map((palabra) => palabra[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }, [perfil.nombre_completo]);

  useEffect(() => {
    cargarTrabajos();
  }, []);

  const cargarTrabajos = async () => {
    setCargando(true);
    setErrorSupabase("");

    try {
      const {
        data,
        error,
      } = await supabase
        .from("trabajos")
        .select(`
          id,
          codigo,
          equipo,
          ubicacion_referencia,
          estado,
          fecha_inicio,
          fecha_finalizacion,
          tecnico_id,
          tipo_proyecto_id,
          checklist_version_id,
          sitio_id,
          tipos_proyecto (
            id,
            nombre,
            descripcion
          ),
          tecnicos (
            id,
            nombre_completo
          )
        `)
        .order("fecha_inicio", {
          ascending: false,
        });

      if (error) {
        throw error;
      }

      setTrabajos(data || []);
    } catch (error) {
      console.error(
        "Error al cargar trabajos:",
        error
      );

      setErrorSupabase(
        `No se pudieron cargar los trabajos: ${error.message}`
      );
    } finally {
      setCargando(false);
    }
  };

  const cargarEvidenciasTrabajo =
    async (trabajo) => {
      setErrorSupabase("");

      try {
        const {
          data,
          error,
        } = await supabase
          .from("evidencias")
          .select("*")
          .eq(
            "trabajo_id",
            trabajo.id
          )
          .order("id");

        if (error) {
          throw error;
        }

        const convertidas = {};

        (data || []).forEach(
          (evidencia) => {
            convertidas[
              evidencia.evidencia_codigo
            ] = evidencia;
          }
        );

        setEvidenciasCompletadas(
          convertidas
        );
      } catch (error) {
        console.error(
          "Error al cargar evidencias:",
          error
        );

        setErrorSupabase(
          `No se pudieron cargar las evidencias: ${error.message}`
        );
      }
    };

  const abrirTrabajoTecnico =
    async (trabajo) => {
      setResumenDinamico({ total: 0, estado: "borrador" });
      setTrabajoSeleccionado(
        trabajo
      );

      setEvidenciasCompletadas(
        {}
      );

      await cargarEvidenciasTrabajo(trabajo);
      setVersionTrabajo(null);
      if (trabajo.checklist_version_id) {
        setCargandoVersion(true);
        const { data: version, error: errorVersion } = await supabase
          .from("ft_checklist_versiones")
          .select("id,version,contenido,tipo_proyecto_id")
          .eq("id", trabajo.checklist_version_id).single();
        setCargandoVersion(false);
        if (errorVersion || !version) {
          setErrorSupabase("No se pudo consultar la versión del checklist asignada.");
          return;
        }
        if (String(version.tipo_proyecto_id) !== String(trabajo.tipo_proyecto_id)) {
          setErrorSupabase("La versión asignada no corresponde al proyecto.");
          return;
        }
        setVersionTrabajo(version);
      }
      setPantalla("power-on");
    };

  const abrirTrabajoSupervisor =
    async (trabajo) => {
      setTrabajoSeleccionado(
        trabajo
      );

      setEvidenciasCompletadas(
        {}
      );

      await cargarEvidenciasTrabajo(
        trabajo
      );

      setPantalla(
        "supervisor-trabajo"
      );
    };

  const volverTrabajos = () => {
    void cargarTrabajos();
    setTrabajoSeleccionado(
      null
    );

    setEvidenciasCompletadas(
      {}
    );

    setPantalla(
      modo === "supervisor"
        ? "supervisor"
        : "inicio"
    );
  };

  const limpiarFotoTemporal =
    () => {
      if (fotoPreview) {
        URL.revokeObjectURL(
          fotoPreview
        );
      }

      if (miniaturaPreview) {
        URL.revokeObjectURL(
          miniaturaPreview
        );
      }

      setFotoSeleccionada(null);
      setFotoPreview(null);
      setMiniaturaBlob(null);
      setMiniaturaPreview(null);
      setDatosMiniatura(null);
      setResultadoCalidad(null);
      setRegistroEvidencia(null);
      setErrorGPS("");
    };

  const abrirEvidencia = (
    evidencia,
    etapa
  ) => {
    limpiarFotoTemporal();

    setEvidenciaSeleccionada({
      ...evidencia,
      etapa,
    });

    setErrorSupabase("");

    setPantalla(
      "evidencia"
    );
  };

  const cargarImagenDesdeArchivo =
    (archivo) => {
      return new Promise(
        (resolve, reject) => {
          const imagen =
            new Image();

          const url =
            URL.createObjectURL(
              archivo
            );

          imagen.onload = () => {
            URL.revokeObjectURL(
              url
            );

            resolve(imagen);
          };

          imagen.onerror = () => {
            URL.revokeObjectURL(
              url
            );

            reject(
              new Error(
                "No se pudo cargar la imagen."
              )
            );
          };

          imagen.src = url;
        }
      );
    };

  const manejarFoto =
    async (event) => {
      const archivo =
        event.target.files?.[0];

      if (!archivo) {
        return;
      }

      if (
        !archivo.type.startsWith(
          "image/"
        )
      ) {
        alert(
          "Selecciona una imagen válida."
        );

        return;
      }

      limpiarFotoTemporal();

      const urlTemporal =
        URL.createObjectURL(
          archivo
        );

      setFotoSeleccionada(
        archivo
      );

      setFotoPreview(
        urlTemporal
      );

      await Promise.all([
        analizarCalidadImagen(
          urlTemporal
        ),
        generarMiniatura(
          archivo
        ),
      ]);
    };

  const generarMiniatura =
    async (archivo) => {
      try {
        const imagen =
          await cargarImagenDesdeArchivo(
            archivo
          );

        const maxDimension =
          1280;

        let ancho =
          imagen.naturalWidth;

        let alto =
          imagen.naturalHeight;

        if (
          ancho >
            maxDimension ||
          alto >
            maxDimension
        ) {
          if (ancho >= alto) {
            const proporcion =
              maxDimension /
              ancho;

            ancho =
              maxDimension;

            alto =
              Math.round(
                alto *
                  proporcion
              );
          } else {
            const proporcion =
              maxDimension /
              alto;

            alto =
              maxDimension;

            ancho =
              Math.round(
                ancho *
                  proporcion
              );
          }
        }

        const canvas =
          document.createElement(
            "canvas"
          );

        canvas.width = ancho;
        canvas.height = alto;

        const contexto =
          canvas.getContext("2d");

        contexto.drawImage(
          imagen,
          0,
          0,
          ancho,
          alto
        );

        const blob =
          await new Promise(
            (resolve) => {
              canvas.toBlob(
                resolve,
                "image/jpeg",
                0.72
              );
            }
          );

        if (!blob) {
          throw new Error(
            "No se pudo generar la miniatura."
          );
        }

        const urlMiniatura =
          URL.createObjectURL(
            blob
          );

        const ahorro =
          archivo.size > 0
            ? Math.round(
                (1 -
                  blob.size /
                    archivo.size) *
                  100
              )
            : 0;

        setMiniaturaBlob(
          blob
        );

        setMiniaturaPreview(
          urlMiniatura
        );

        setDatosMiniatura({
          ancho,
          alto,
          pesoOriginal:
            archivo.size,
          pesoMiniatura:
            blob.size,
          ahorro,
        });
      } catch (error) {
        console.error(
          "Error miniatura:",
          error
        );
      }
    };

  const analizarCalidadImagen =
    async (urlImagen) => {
      setAnalizando(true);

      try {
        const imagen =
          new Image();

        imagen.src =
          urlImagen;

        await new Promise(
          (resolve, reject) => {
            imagen.onload =
              resolve;

            imagen.onerror =
              reject;
          }
        );

        const anchoOriginal =
          imagen.naturalWidth;

        const altoOriginal =
          imagen.naturalHeight;

        const resolucionAceptable =
          anchoOriginal >=
            800 &&
          altoOriginal >=
            600;

        const maxAnalisis =
          500;

        let anchoCanvas =
          anchoOriginal;

        let altoCanvas =
          altoOriginal;

        if (
          anchoOriginal >
            altoOriginal &&
          anchoOriginal >
            maxAnalisis
        ) {
          anchoCanvas =
            maxAnalisis;

          altoCanvas =
            Math.round(
              (altoOriginal /
                anchoOriginal) *
                maxAnalisis
            );
        } else if (
          altoOriginal >=
            anchoOriginal &&
          altoOriginal >
            maxAnalisis
        ) {
          altoCanvas =
            maxAnalisis;

          anchoCanvas =
            Math.round(
              (anchoOriginal /
                altoOriginal) *
                maxAnalisis
            );
        }

        const canvas =
          document.createElement(
            "canvas"
          );

        canvas.width =
          anchoCanvas;

        canvas.height =
          altoCanvas;

        const ctx =
          canvas.getContext(
            "2d",
            {
              willReadFrequently:
                true,
            }
          );

        ctx.drawImage(
          imagen,
          0,
          0,
          anchoCanvas,
          altoCanvas
        );

        const imageData =
          ctx.getImageData(
            0,
            0,
            anchoCanvas,
            altoCanvas
          );

        const pixeles =
          imageData.data;

        let sumaBrillo = 0;

        const grises =
          new Float32Array(
            anchoCanvas *
              altoCanvas
          );

        for (
          let i = 0,
            p = 0;
          i <
          pixeles.length;
          i += 4, p++
        ) {
          const r =
            pixeles[i];

          const g =
            pixeles[
              i + 1
            ];

          const b =
            pixeles[
              i + 2
            ];

          const gris =
            0.299 * r +
            0.587 * g +
            0.114 * b;

          grises[p] =
            gris;

          sumaBrillo +=
            gris;
        }

        const brilloPromedio =
          sumaBrillo /
          grises.length;

        const iluminacionAceptable =
          brilloPromedio >=
            45 &&
          brilloPromedio <=
            220;

        let sumaBordes = 0;
        let sumaBordesCuadrado =
          0;
        let cantidadBordes = 0;

        for (
          let y = 1;
          y <
          altoCanvas - 1;
          y++
        ) {
          for (
            let x = 1;
            x <
            anchoCanvas - 1;
            x++
          ) {
            const indice =
              y *
                anchoCanvas +
              x;

            const centro =
              grises[indice];

            const arriba =
              grises[
                indice -
                  anchoCanvas
              ];

            const abajo =
              grises[
                indice +
                  anchoCanvas
              ];

            const izquierda =
              grises[
                indice - 1
              ];

            const derecha =
              grises[
                indice + 1
              ];

            const laplaciano =
              arriba +
              abajo +
              izquierda +
              derecha -
              4 * centro;

            sumaBordes +=
              laplaciano;

            sumaBordesCuadrado +=
              laplaciano *
              laplaciano;

            cantidadBordes++;
          }
        }

        const mediaBordes =
          sumaBordes /
          cantidadBordes;

        const varianzaNitidez =
          sumaBordesCuadrado /
            cantidadBordes -
          mediaBordes *
            mediaBordes;

        const nitidezAceptable =
          varianzaNitidez >=
          80;

        const calidadGeneral =
          resolucionAceptable &&
          iluminacionAceptable &&
          nitidezAceptable;

        setResultadoCalidad({
          ancho:
            anchoOriginal,

          alto:
            altoOriginal,

          resolucionAceptable,

          brilloPromedio:
            Math.round(
              brilloPromedio
            ),

          iluminacionAceptable,

          nitidez:
            Math.round(
              varianzaNitidez
            ),

          nitidezAceptable,

          calidadGeneral,
        });
      } catch (error) {
        console.error(
          error
        );

        setResultadoCalidad({
          error: true,
          calidadGeneral:
            false,
        });
      } finally {
        setAnalizando(
          false
        );
      }
    };

  const formatearFechaHora =
    (fecha) => {
      return new Intl.DateTimeFormat(
        "es-PE",
        {
          dateStyle:
            "medium",
          timeStyle:
            "medium",
        }
      ).format(fecha);
    };

  // Consulta puntual: no se ejecuta en cada renderizado.
  const obtenerDireccion = async (latitud, longitud) => {
    const parametros = new URLSearchParams({
      lat: String(latitud),
      lon: String(longitud),
      format: "jsonv2",
      addressdetails: "1",
      zoom: "18",
      "accept-language": "es",
    });
    const respuesta = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${parametros}`,
      { headers: { Accept: "application/json" } }
    );
    if (!respuesta.ok) throw new Error("Servicio de direcciones no disponible");
    const datos = await respuesta.json();
    const a = datos.address || {};
    return {
      direccion: datos.display_name || null,
      distrito: a.city_district || a.suburb || a.town || a.city ||
        a.municipality || a.county || null,
    };
  };

  const confirmarFoto = () => {
    if (!fotoSeleccionada) return;
    if (!resultadoCalidad?.calidadGeneral) {
      alert("La fotografía no supera las validaciones.");
      return;
    }

    setRegistrando(true);
    setErrorGPS("");
    setRegistroEvidencia(null);

    const guardarSinGPS = (mensaje) => {
      const fecha = new Date();
      setRegistroEvidencia({
        fechaISO: fecha.toISOString(),
        fechaLegible: formatearFechaHora(fecha),
        latitud: null, longitud: null, precision: null,
        altitud: null, precisionAltitud: null,
        direccion: null, distrito: null,
      });
      setErrorGPS(mensaje);
      setRegistrando(false);
    };

    if (!navigator.geolocation) {
      guardarSinGPS("Este dispositivo no permite obtener ubicación.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (posicion) => {
        const fecha = new Date(posicion.timestamp);
        const datosBase = {
          fechaISO: fecha.toISOString(),
          fechaLegible: formatearFechaHora(fecha),
          latitud: posicion.coords.latitude,
          longitud: posicion.coords.longitude,
          precision: posicion.coords.accuracy,
          altitud: posicion.coords.altitude,
          precisionAltitud: posicion.coords.altitudeAccuracy,
          direccion: null,
          distrito: null,
        };
        // Aunque falle internet o el geocodificador, se conservan las coordenadas.
        setRegistroEvidencia(datosBase);
        try {
          const lugar = await obtenerDireccion(datosBase.latitud, datosBase.longitud);
          setRegistroEvidencia({ ...datosBase, ...lugar });
        } catch (error) {
          console.warn("No se pudo convertir el GPS en dirección:", error);
          setErrorGPS("Dirección no disponible; se conservaron las coordenadas.");
        } finally {
          setRegistrando(false);
        }
      },
      (error) => {
        const mensajes = {
          1: "Permiso de ubicación denegado. Activa el GPS y autoriza al navegador.",
          2: "Ubicación no disponible en este momento.",
          3: "Se agotó el tiempo de espera del GPS.",
        };
        guardarSinGPS(mensajes[error.code] || "No se pudo obtener la ubicación.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const guardarEvidencia =
    async () => {
      if (
        !trabajoSeleccionado ||
        !evidenciaSeleccionada ||
        !registroEvidencia ||
        !resultadoCalidad ||
        !miniaturaBlob
      ) {
        return;
      }

      setGuardando(true);
      setErrorSupabase("");

      try {
        const rutaMiniatura =
          `${usuario.id}/${trabajoSeleccionado.codigo}/${evidenciaSeleccionada.id}/preview.jpg`;

        const {
          error:
            errorStorage,
        } =
          await supabase.storage
            .from(
              "evidencias-preview"
            )
            .upload(
              rutaMiniatura,
              miniaturaBlob,
              {
                contentType:
                  "image/jpeg",

                cacheControl:
                  "3600",

                upsert: true,
              }
            );

        if (
          errorStorage
        ) {
          throw new Error(
            `Error al subir miniatura: ${errorStorage.message}`
          );
        }

        const registro = {
          trabajo_id:
            trabajoSeleccionado.id,

          evidencia_codigo:
            evidenciaSeleccionada.id,

          etapa:
            evidenciaSeleccionada.etapa,

          titulo:
            evidenciaSeleccionada.titulo,

          estado:
            "pendiente_revision",

          fecha_captura:
            registroEvidencia.fechaISO,

          latitud:
            registroEvidencia.latitud,

          longitud:
            registroEvidencia.longitud,

          precision_gps:
            registroEvidencia.precision,
          direccion_gps: registroEvidencia.direccion,
          distrito_gps: registroEvidencia.distrito,
          altitud_gps: registroEvidencia.altitud,
          precision_altitud_gps: registroEvidencia.precisionAltitud,

          ancho_imagen:
            resultadoCalidad.ancho,

          alto_imagen:
            resultadoCalidad.alto,

          brillo:
            resultadoCalidad.brilloPromedio,

          nitidez:
            resultadoCalidad.nitidez,

          foto_original_nombre:
            fotoSeleccionada
              ?.name || null,

          miniatura_url:
            rutaMiniatura,

          observacion: null,
        };

        const {
          data,
          error,
        } = await supabase
          .from("evidencias")
          .upsert(
            registro,
            {
              onConflict:
                "trabajo_id,evidencia_codigo",
            }
          )
          .select()
          .single();

        if (error) {
          throw error;
        }

        setEvidenciasCompletadas(
          (anteriores) => ({
            ...anteriores,

            [data.evidencia_codigo]:
              data,
          })
        );

        limpiarFotoTemporal();

        setEvidenciaSeleccionada(
          null
        );

        setPantalla(
          "power-on"
        );
      } catch (error) {
        console.error(
          error
        );

        setErrorSupabase(
          error.message ||
            "No se pudo guardar la evidencia."
        );
      } finally {
        setGuardando(
          false
        );
      }
    };

  const abrirSupervisorEvidencia =
    async (evidencia) => {
      setEvidenciaSupervisor(
        evidencia
      );

      setUrlSupervisor(
        null
      );

      setCargandoSupervisor(
        true
      );

      setPantalla(
        "supervisor-evidencia"
      );

      try {
        if (
          evidencia.miniatura_url
        ) {
          const {
            data,
            error,
          } =
            await supabase.storage
              .from(
                "evidencias-preview"
              )
              .createSignedUrl(
                evidencia.miniatura_url,
                3600
              );

          if (error) {
            throw error;
          }

          setUrlSupervisor(
            data.signedUrl
          );
        }
      } catch (error) {
        console.error(
          error
        );

        setErrorSupabase(
          "No se pudo cargar la miniatura."
        );
      } finally {
        setCargandoSupervisor(
          false
        );
      }
    };

  const cambiarEstadoEvidencia =
    async (
      estado,
      observacion = null
    ) => {
      if (
        !evidenciaSupervisor
      ) {
        return;
      }

      setGuardando(true);
      setErrorSupabase("");

      try {
        const {
          data,
          error,
        } = await supabase
          .from("evidencias")
          .update({
            estado,
            observacion,
          })
          .eq(
            "id",
            evidenciaSupervisor.id
          )
          .select()
          .single();

        if (error) {
          throw error;
        }

        setEvidenciaSupervisor(
          data
        );

        setEvidenciasCompletadas(
          (anteriores) => ({
            ...anteriores,

            [data.evidencia_codigo]:
              data,
          })
        );
      } catch (error) {
        console.error(
          error
        );

        setErrorSupabase(
          error.message ||
            "No se pudo actualizar la evidencia."
        );
      } finally {
        setGuardando(
          false
        );
      }
    };

  const aprobarEvidencia =
    () => {
      cambiarEstadoEvidencia(
        "aprobada",
        null
      );
    };

  const observarEvidencia =
    () => {
      const comentario =
        window.prompt(
          "Escribe la observación para el técnico:"
        );

      if (
        !comentario ||
        !comentario.trim()
      ) {
        return;
      }

      cambiarEstadoEvidencia(
        "observada",
        comentario.trim()
      );
    };

  const devolverRevision =
    () => {
      cambiarEstadoEvidencia(
        "pendiente_revision",
        null
      );
    };

  const obtenerEstadoTexto =
    (estado) => {
      switch (estado) {
        case "aprobada":
          return "Aprobada";

        case "observada":
          return "Observada";

        case "pendiente_revision":
          return "Pendiente de revisión";

        case "finalizado":
          return "Finalizado";

        default:
          return "En proceso";
      }
    };

  const obtenerEstadoClase =
    (estado) => {
      switch (estado) {
        case "aprobada":
          return "status-approved";

        case "observada":
          return "status-observed";

        default:
          return "status-review";
      }
    };

  const formatearPeso =
    (bytes) => {
      if (
        !bytes &&
        bytes !== 0
      ) {
        return "-";
      }

      if (bytes < 1024) {
        return `${bytes} B`;
      }

      if (
        bytes <
        1024 * 1024
      ) {
        return `${(
          bytes / 1024
        ).toFixed(1)} KB`;
      }

      return `${(
        bytes /
        1024 /
        1024
      ).toFixed(2)} MB`;
    };

  /* ======================================================
     SUPERVISOR: EVIDENCIA
     ====================================================== */

  if (
    modo ===
      "supervisor" &&
    pantalla ===
      "supervisor-evidencia" &&
    evidenciaSupervisor
  ) {
    return (
      <div className="app">
        <header className="topbar project-topbar">
          <button
            className="back-button"
            onClick={() => {
              setPantalla(
                "supervisor-trabajo"
              );

              setEvidenciaSupervisor(
                null
              );

              setUrlSupervisor(
                null
              );
            }}
          >
            ←
          </button>

          <div>
            <p className="brand-small">
              {trabajoSeleccionado?.codigo}
            </p>

            <h1>
              Revisión
            </h1>
          </div>

          <div className="avatar supervisor-avatar">
            {iniciales}
          </div>
        </header>

        <main className="content">
          <section className="review-detail-card">
            <span className="detail-stage">
              {
                evidenciaSupervisor.etapa
              }
            </span>

            <h2>
              {
                evidenciaSupervisor.titulo
              }
            </h2>

            <span
              className={`review-status ${obtenerEstadoClase(
                evidenciaSupervisor.estado
              )}`}
            >
              {obtenerEstadoTexto(
                evidenciaSupervisor.estado
              )}
            </span>
          </section>

          <section className="review-photo-card">
            <h3>
              Evidencia fotográfica
            </h3>

            {cargandoSupervisor ? (
              <div className="image-loading">
                Cargando fotografía...
              </div>
            ) : urlSupervisor ? (
              <img
                src={
                  urlSupervisor
                }
                alt={
                  evidenciaSupervisor.titulo
                }
                className="supervisor-photo"
              />
            ) : (
              <div className="image-loading">
                No se pudo cargar la fotografía.
              </div>
            )}

            <p className="private-photo-note">
              🔒 Miniatura privada almacenada en Supabase.
            </p>
          </section>

          <section className="review-data-card">
            <h3>
              Información registrada
            </h3>

            <div className="review-data-row">
              <span>
                Trabajo
              </span>

              <strong>
                {
                  trabajoSeleccionado?.codigo
                }
              </strong>
            </div>

            <div className="review-data-row">
              <span>
                👷 Técnico
              </span>

              <strong>
                {trabajoSeleccionado
                  ?.tecnicos
                  ?.nombre_completo ||
                  "Sin asignar"}
              </strong>
            </div>

            <div className="review-data-row">
              <span>
                📅 Fecha
              </span>

              <strong>
                {evidenciaSupervisor.fecha_captura
                  ? new Date(
                      evidenciaSupervisor.fecha_captura
                    ).toLocaleString(
                      "es-PE"
                    )
                  : "Sin información"}
              </strong>
            </div>

            <div className="review-data-row">
              <span>
                📍 GPS
              </span>

              <strong>
                {evidenciaSupervisor.latitud !=
                  null &&
                evidenciaSupervisor.longitud !=
                  null
                  ? `${Number(
                      evidenciaSupervisor.latitud
                    ).toFixed(
                      6
                    )}, ${Number(
                      evidenciaSupervisor.longitud
                    ).toFixed(
                      6
                    )}`
                  : "No disponible"}
              </strong>
            </div>

            <div className="review-data-row">
              <span>📍 Dirección</span>
              <strong>{evidenciaSupervisor.direccion_gps || "No disponible"}</strong>
            </div>
            <div className="review-data-row">
              <span>🏙 Distrito</span>
              <strong>{evidenciaSupervisor.distrito_gps || "No disponible"}</strong>
            </div>
            <div className="review-data-row">
              <span>⛰ Altitud</span>
              <strong>{evidenciaSupervisor.altitud_gps != null
                ? `${Number(evidenciaSupervisor.altitud_gps).toFixed(1)} m`
                : "No disponible"}</strong>
            </div>
            {evidenciaSupervisor.latitud != null && evidenciaSupervisor.longitud != null && (
              <div className="review-data-row">
                <span>🗺 Mapa</span>
                <a href={`https://www.google.com/maps?q=${evidenciaSupervisor.latitud},${evidenciaSupervisor.longitud}`}
                   target="_blank" rel="noopener noreferrer">Ver en Google Maps</a>
              </div>
            )}

            <div className="review-data-row">
              <span>
                🎯 Precisión
              </span>

              <strong>
                {evidenciaSupervisor.precision_gps !=
                null
                  ? `${Math.round(
                      evidenciaSupervisor.precision_gps
                    )} m`
                  : "No disponible"}
              </strong>
            </div>

            <div className="review-data-row">
              <span>
                🖼 Resolución
              </span>

              <strong>
                {
                  evidenciaSupervisor.ancho_imagen
                }{" "}
                ×{" "}
                {
                  evidenciaSupervisor.alto_imagen
                }
              </strong>
            </div>

            <div className="review-data-row">
              <span>
                ☀️ Brillo
              </span>

              <strong>
                {
                  evidenciaSupervisor.brillo
                }
                /255
              </strong>
            </div>

            <div className="review-data-row">
              <span>
                🔍 Nitidez
              </span>

              <strong>
                {
                  evidenciaSupervisor.nitidez
                }
              </strong>
            </div>
          </section>

          {evidenciaSupervisor.observacion && (
            <section className="observation-card">
              <strong>
                ⚠ Observación
              </strong>

              <p>
                {
                  evidenciaSupervisor.observacion
                }
              </p>
            </section>
          )}

          {errorSupabase && (
            <div className="supabase-error">
              ⚠ {errorSupabase}
            </div>
          )}

          <div className="review-actions">
            <button
              className="approve-button"
              onClick={
                aprobarEvidencia
              }
              disabled={
                guardando
              }
            >
              ✓ Aprobar
            </button>

            <button
              className="observe-button"
              onClick={
                observarEvidencia
              }
              disabled={
                guardando
              }
            >
              ⚠ Observar
            </button>
          </div>

          {evidenciaSupervisor.estado !==
            "pendiente_revision" && (
            <button
              className="return-review-button"
              onClick={
                devolverRevision
              }
              disabled={
                guardando
              }
            >
              Devolver a pendiente
            </button>
          )}
        </main>
      </div>
    );
  }

  /* ======================================================
     SUPERVISOR: TRABAJO
     ====================================================== */

  if (
    modo ===
      "supervisor" &&
    pantalla ===
      "supervisor-trabajo" &&
    trabajoSeleccionado
  ) {
    return (
      <div className="app">
        <header className="topbar project-topbar">
          <button
            className="back-button"
            onClick={
              volverTrabajos
            }
          >
            ←
          </button>

          <div>
            <p className="brand-small">
              SUPERVISIÓN
            </p>

            <h1>
              {
                trabajoSeleccionado.codigo
              }
            </h1>
          </div>

          <div className="avatar supervisor-avatar">
            {iniciales}
          </div>
        </header>

        <main className="content">
          <section className="project-summary-card">
            <p className="project-label">
              {trabajoSeleccionado
                .tipos_proyecto
                ?.nombre ||
                "Proyecto"}
            </p>

            <h2>
              {
                trabajoSeleccionado.equipo
              }
            </h2>

            <p className="project-description">
              Técnico:{" "}
              {trabajoSeleccionado
                .tecnicos
                ?.nombre_completo ||
                "Sin asignar"}
            </p>

            <p className="project-description">
              {trabajoSeleccionado
                .ubicacion_referencia ||
                "Sin ubicación de referencia"}
            </p>
          </section>

          <VisitasTrabajo trabajo={trabajoSeleccionado} rol="supervisor" />
          {trabajoSeleccionado.checklist_version_id && <RevisionFotosDinamicas trabajo={trabajoSeleccionado} />}
          {!trabajoSeleccionado.checklist_version_id && <>
          <div className="supervisor-stats">
            <div>
              <strong>
                {
                  numeroCompletadas
                }
              </strong>

              <span>
                Recibidas
              </span>
            </div>

            <div>
              <strong>
                {
                  numeroAprobadas
                }
              </strong>

              <span>
                Aprobadas
              </span>
            </div>

            <div>
              <strong>
                {
                  numeroObservadas
                }
              </strong>

              <span>
                Observadas
              </span>
            </div>
          </div>

          <section className="supervisor-progress-card">
            <div className="project-progress-row">
              <span>
                Progreso
              </span>

              <strong>
                {porcentaje}%
              </strong>
            </div>

            <div className="progress-bar">
              <div
                className="progress-value"
                style={{
                  width: `${porcentaje}%`,
                }}
              />
            </div>

            <p>
              {numeroCompletadas} de{" "}
              {totalEvidencias} evidencias recibidas.
            </p>
          </section>

          <section className="section">
            <div className="section-header">
              <h3>
                Evidencias
              </h3>

              <span>
                {
                  numeroCompletadas
                }
              </span>
            </div>

            {numeroCompletadas ===
            0 ? (
              <div className="empty-supervisor">
                <span>
                  📷
                </span>

                <h3>
                  Sin evidencias
                </h3>

                <p>
                  El técnico todavía no ha enviado evidencias.
                </p>
              </div>
            ) : (
              <div className="supervisor-evidence-list">
                {Object.values(
                  evidenciasCompletadas
                ).map(
                  (
                    evidencia
                  ) => (
                    <button
                      key={
                        evidencia.id
                      }
                      className="supervisor-evidence-item"
                      onClick={() =>
                        abrirSupervisorEvidencia(
                          evidencia
                        )
                      }
                    >
                      <div className="supervisor-evidence-icon">
                        📷
                      </div>

                      <div className="supervisor-evidence-info">
                        <strong>
                          {
                            evidencia.titulo
                          }
                        </strong>

                        <span>
                          {
                            evidencia.etapa
                          }
                        </span>

                        <span
                          className={`inline-status ${obtenerEstadoClase(
                            evidencia.estado
                          )}`}
                        >
                          {obtenerEstadoTexto(
                            evidencia.estado
                          )}
                        </span>
                      </div>

                      <span className="evidence-arrow">
                        ›
                      </span>
                    </button>
                  )
                )}
              </div>
            )}
          </section>
          </>}
        </main>
      </div>
    );
  }

  const volverDesdeAdministracion = () => {
    setPantalla("supervisor");
    void cargarTrabajos();
  };

  // Paso 20: Administración independiente, accesible solo al supervisor.
  if (modo === "supervisor" && pantalla === "administracion") {
    return (
      <AdminPanel
        nombreSupervisor={perfil.nombre_completo}
        onVolver={volverDesdeAdministracion}
        onCerrarSesion={cerrarSesion}
      />
    );
  }

  /* ======================================================
     SUPERVISOR: LISTA DE TRABAJOS
     ====================================================== */

  if (
    modo ===
      "supervisor" &&
    pantalla ===
      "supervisor"
  ) {
    return (
      <div className="app">
        <header className="topbar">
          <div>
            <p className="brand-small">
              FORCE TELECOM
            </p>

            <h1>
              Supervisión
            </h1>
          </div>

          <div className="avatar supervisor-avatar">
            {iniciales}
          </div>
        </header>

        <main className="content">
          <section className="welcome">
            <p className="welcome-label">
              Bienvenido
            </p>

            <h2>
              {
                perfil.nombre_completo
              }
            </h2>

            <p className="welcome-text">
              Revisa los trabajos y las evidencias enviadas por los técnicos.
            </p>
          </section>

          {errorSupabase && (
            <div className="supabase-error">
              ⚠ {errorSupabase}
            </div>
          )}

          <AsignarChecklist trabajos={trabajos} onAsignado={cargarTrabajos} />

          <section className="admin-entry" aria-label="Administración">
            <div className="admin-entry-copy">
              <span className="admin-entry-label">CONFIGURACIÓN</span>
              <h3>Administración</h3>
              <p>Prepara la gestión de áreas, zonas, plantillas y requisitos desde el sistema.</p>
            </div>
            <button
              type="button"
              className="admin-entry-button"
              onClick={() => setPantalla("administracion")}
            >
              Abrir administración →
            </button>
          </section>

          <section className="section">
            <div className="section-header">
              <h3>
                Trabajos
              </h3>

              <span>
                {trabajos.length}
              </span>
            </div>

            {cargando ? (
              <div className="empty-supervisor">
                Cargando trabajos...
              </div>
            ) : trabajos.length ===
              0 ? (
              <div className="empty-supervisor">
                <span>
                  📋
                </span>

                <h3>
                  Sin trabajos
                </h3>

                <p>
                  No existen trabajos disponibles.
                </p>
              </div>
            ) : (
              <div className="jobs-list">
                {trabajos.map(
                  (trabajo) => (
                    <article
                      className="job-card"
                      key={
                        trabajo.id
                      }
                    >
                      <div className="job-card-top">
                        <div className="job-icon">
                          ⚡
                        </div>

                        <div className="job-info">
                          <p className="job-type">
                            {trabajo
                              .tipos_proyecto
                              ?.nombre ||
                              "Proyecto"}
                          </p>

                          <h4>
                            {
                              trabajo.codigo
                            }
                          </h4>

                          <p className="job-location">
                            {trabajo.equipo ||
                              "Sin equipo"}
                          </p>

                          <p className="job-location">
                            👷{" "}
                            {trabajo
                              .tecnicos
                              ?.nombre_completo ||
                              "Sin técnico"}
                          </p>
                        </div>
                      </div>

                      <div className="job-status-row">
                        <span className="status-badge">
                          {obtenerEstadoTexto(
                            trabajo.estado
                          )}
                        </span>
                      </div>

                      <button
                        className="primary-button"
                        onClick={() =>
                          abrirTrabajoSupervisor(
                            trabajo
                          )
                        }
                      >
                        Revisar trabajo
                        <span>
                          →
                        </span>
                      </button>
                    </article>
                  )
                )}
              </div>
            )}
          </section>

          <button
            className="logout-button"
            onClick={
              cerrarSesion
            }
          >
            Cerrar sesión
          </button>
        </main>
      </div>
    );
  }

  /* ======================================================
     TÉCNICO: DETALLE DE EVIDENCIA
     ====================================================== */

  if (
    modo ===
      "tecnico" &&
    pantalla ===
      "evidencia" &&
    evidenciaSeleccionada &&
    trabajoSeleccionado
  ) {
    const registroActual =
      evidenciasCompletadas[
        evidenciaSeleccionada.id
      ];

    return (
      <div className="app">
        <header className="topbar project-topbar">
          <button
            className="back-button"
            onClick={() =>
              setPantalla(
                "power-on"
              )
            }
          >
            ←
          </button>

          <div>
            <p className="brand-small">
              {
                trabajoSeleccionado.codigo
              }
            </p>

            <h1>
              Evidencia
            </h1>
          </div>

          <div className="avatar">
            {iniciales}
          </div>
        </header>

        <main className="content">
          <section className="evidence-detail-card">
            <span className="detail-stage">
              {
                evidenciaSeleccionada.etapa
              }
            </span>

            <h2>
              {
                evidenciaSeleccionada.titulo
              }
            </h2>

            <p className="detail-description">
              {
                evidenciaSeleccionada.descripcion
              }
            </p>

            {registroActual && (
              <div
                className={`technician-result ${obtenerEstadoClase(
                  registroActual.estado
                )}`}
              >
                <strong>
                  {obtenerEstadoTexto(
                    registroActual.estado
                  )}
                </strong>

                {registroActual.observacion && (
                  <p>
                    {
                      registroActual.observacion
                    }
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="guide-card">
            <h3>
              ¿Cómo debe tomarse?
            </h3>

            <ul className="recommendation-list">
              {evidenciaSeleccionada.recomendaciones.map(
                (
                  recomendacion
                ) => (
                  <li
                    key={
                      recomendacion
                    }
                  >
                    {
                      recomendacion
                    }
                  </li>
                )
              )}
            </ul>
          </section>

          {!fotoPreview && (
            <label className="camera-button">
              📷{" "}
              {registroActual
                ? "Reemplazar fotografía"
                : "Tomar fotografía"}

              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={
                  manejarFoto
                }
                hidden
              />
            </label>
          )}

          {fotoPreview && (
            <>
              <section className="photo-preview-card">
                <h3>
                  Foto original
                </h3>

                <img
                  src={
                    fotoPreview
                  }
                  alt="Original"
                  className="photo-preview"
                />

                <div className="photo-info">
                  <strong>
                    {
                      fotoSeleccionada?.name
                    }
                  </strong>

                  <span>
                    {formatearPeso(
                      fotoSeleccionada?.size
                    )}
                  </span>
                </div>
              </section>

              {miniaturaPreview &&
                datosMiniatura && (
                  <section className="thumbnail-card">
                    <div className="thumbnail-header">
                      <div>
                        <p className="quality-label">
                          VERSIÓN OPTIMIZADA
                        </p>

                        <h3>
                          Miniatura para la nube
                        </h3>
                      </div>

                      <span className="saving-badge">
                        -
                        {
                          datosMiniatura.ahorro
                        }
                        %
                      </span>
                    </div>

                    <img
                      src={
                        miniaturaPreview
                      }
                      alt="Miniatura"
                      className="thumbnail-preview"
                    />

                    <div className="compression-stats">
                      <div>
                        <span>
                          Original
                        </span>

                        <strong>
                          {formatearPeso(
                            datosMiniatura.pesoOriginal
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Miniatura
                        </span>

                        <strong>
                          {formatearPeso(
                            datosMiniatura.pesoMiniatura
                          )}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Resolución
                        </span>

                        <strong>
                          {
                            datosMiniatura.ancho
                          }{" "}
                          ×{" "}
                          {
                            datosMiniatura.alto
                          }
                        </strong>
                      </div>

                      <div>
                        <span>
                          Ahorro
                        </span>

                        <strong>
                          {
                            datosMiniatura.ahorro
                          }
                          %
                        </strong>
                      </div>
                    </div>
                  </section>
                )}

              <section className="quality-card">
                <div className="quality-header">
                  <div>
                    <p className="quality-label">
                      VALIDACIÓN AUTOMÁTICA
                    </p>

                    <h3>
                      Calidad de fotografía
                    </h3>
                  </div>

                  {analizando && (
                    <span className="analyzing-badge">
                      Analizando...
                    </span>
                  )}
                </div>

                {!analizando &&
                  resultadoCalidad && (
                    <div className="quality-results">
                      <div className="quality-row">
                        <div>
                          <span className="quality-name">
                            Resolución
                          </span>

                          <span className="quality-value">
                            {
                              resultadoCalidad.ancho
                            }{" "}
                            ×{" "}
                            {
                              resultadoCalidad.alto
                            }
                          </span>
                        </div>

                        <span
                          className={
                            resultadoCalidad.resolucionAceptable
                              ? "quality-ok"
                              : "quality-error"
                          }
                        >
                          {resultadoCalidad.resolucionAceptable
                            ? "✓ Correcta"
                            : "✕ Baja"}
                        </span>
                      </div>

                      <div className="quality-row">
                        <div>
                          <span className="quality-name">
                            Iluminación
                          </span>

                          <span className="quality-value">
                            {
                              resultadoCalidad.brilloPromedio
                            }
                            /255
                          </span>
                        </div>

                        <span
                          className={
                            resultadoCalidad.iluminacionAceptable
                              ? "quality-ok"
                              : "quality-error"
                          }
                        >
                          {resultadoCalidad.iluminacionAceptable
                            ? "✓ Correcta"
                            : "✕ Revisar"}
                        </span>
                      </div>

                      <div className="quality-row">
                        <div>
                          <span className="quality-name">
                            Nitidez
                          </span>

                          <span className="quality-value">
                            {
                              resultadoCalidad.nitidez
                            }
                          </span>
                        </div>

                        <span
                          className={
                            resultadoCalidad.nitidezAceptable
                              ? "quality-ok"
                              : "quality-error"
                          }
                        >
                          {resultadoCalidad.nitidezAceptable
                            ? "✓ Correcta"
                            : "✕ Desenfoque"}
                        </span>
                      </div>
                    </div>
                  )}
              </section>

              <div className="photo-actions">
                <label className="secondary-button">
                  📷 Repetir

                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={
                      manejarFoto
                    }
                    hidden
                  />
                </label>

                <button
                  className="confirm-button"
                  onClick={
                    confirmarFoto
                  }
                  disabled={
                    registrando ||
                    analizando ||
                    !resultadoCalidad?.calidadGeneral
                  }
                >
                  {registrando
                    ? "Registrando..."
                    : "Usar esta foto"}
                </button>
              </div>
            </>
          )}

          <section className="metadata-preview">
            <h3>
              Datos de evidencia
            </h3>

            <div className="metadata-item">
              <span>
                📅
              </span>

              <div>
                <strong>
                  Fecha y hora
                </strong>

                <p>
                  {registroEvidencia
                    ? registroEvidencia.fechaLegible
                    : "Pendiente"}
                </p>
              </div>
            </div>

            <div className="metadata-item">
              <span>📍</span>
              <div>
                <strong>Ubicación GPS</strong>
                {registroEvidencia?.latitud != null ? (
                  <>
                    <p><strong>Dirección:</strong> {registroEvidencia.direccion || "No disponible"}</p>
                    <p><strong>Distrito:</strong> {registroEvidencia.distrito || "No disponible"}</p>
                    <p><strong>Latitud:</strong> {registroEvidencia.latitud.toFixed(6)}</p>
                    <p><strong>Longitud:</strong> {registroEvidencia.longitud.toFixed(6)}</p>
                    <p><strong>Precisión:</strong> {registroEvidencia.precision != null
                      ? `± ${Math.round(registroEvidencia.precision)} m` : "No disponible"}</p>
                    <p><strong>Altitud:</strong> {registroEvidencia.altitud != null
                      ? `${registroEvidencia.altitud.toFixed(1)} m` : "No disponible"}</p>
                    <p><a href={`https://www.google.com/maps?q=${registroEvidencia.latitud},${registroEvidencia.longitud}`}
                          target="_blank" rel="noopener noreferrer">Ver en Google Maps</a></p>
                  </>
                ) : <p>{errorGPS || (registrando ? "Obteniendo GPS..." : "Pendiente")}</p>}
                {errorGPS && registroEvidencia?.latitud != null && <p>{errorGPS}</p>}
                <small>Dirección aproximada © OpenStreetMap contributors</small>
              </div>
            </div>

            <div className="metadata-item">
              <span>
                👷
              </span>

              <div>
                <strong>
                  Técnico
                </strong>

                <p>
                  {
                    perfil.nombre_completo
                  }
                </p>
              </div>
            </div>
          </section>

          {errorSupabase && (
            <div className="supabase-error">
              ⚠ {errorSupabase}
            </div>
          )}

          {registroEvidencia && (
            <button
              className="save-evidence-button"
              onClick={
                guardarEvidencia
              }
              disabled={
                guardando ||
                registrando ||
                !miniaturaBlob
              }
            >
              {guardando
                ? "Enviando..."
                : "☁ Enviar evidencia"}
            </button>
          )}
        </main>
      </div>
    );
  }

  /* ======================================================
     TÉCNICO: CHECKLIST
     ====================================================== */

  if (
    modo ===
      "tecnico" &&
    pantalla ===
      "power-on" &&
    trabajoSeleccionado
  ) {
    return (
      <div className="app">
        <header className="topbar project-topbar">
          <button
            className="back-button"
            onClick={
              volverTrabajos
            }
          >
            ←
          </button>

          <div>
            <p className="brand-small">
              {
                trabajoSeleccionado.codigo
              }
            </p>

            <h1>
              {trabajoSeleccionado
                .tipos_proyecto
                ?.nombre ||
                "Proyecto"}
            </h1>
          </div>

          <div className="avatar">
            {iniciales}
          </div>
        </header>

        <main className="content">
          <section className="project-summary-card">
            <p className="project-label">
              {
                trabajoSeleccionado.codigo
              }
            </p>

            <h2>
              {
                trabajoSeleccionado.equipo
              }
            </h2>

            <p className="project-description">
              {trabajoSeleccionado
                .ubicacion_referencia ||
                "Sin ubicación de referencia"}
            </p>

            {versionTrabajo ? <p className="project-description">Checklist versión {versionTrabajo.version}: envío de fotografías individuales por requisito.</p> : null}
            {!versionTrabajo && <div className="project-progress-row">
              <span>
                Progreso
              </span>

              <strong>
                {porcentaje}%
              </strong>
            </div>}

            {!versionTrabajo && <div className="progress-bar">
              <div
                className="progress-value"
                style={{
                  width: `${porcentaje}%`,
                }}
              />
            </div>}

            {!versionTrabajo && <div className="progress-counter">
              {numeroCompletadas} de{" "}
              {totalEvidencias}
            </div>}
          </section>

          <VisitasTrabajo trabajo={trabajoSeleccionado} rol="tecnico" />

          <section className="section">
            <div className="section-header">
              <h3>
                Checklist
              </h3>

              <span>
                {versionTrabajo ? resumenDinamico.total : numeroCompletadas}{" "}
                {versionTrabajo ? "registradas" : "enviadas"}
              </span>
            </div>

            <div className="checklist">
              {versionTrabajo ? (
                <GestionFotosDinamicas trabajo={trabajoSeleccionado} version={versionTrabajo} onResumenCambio={actualizarResumenDinamico} />
              ) : evidenciasPowerOn.map(
                (
                  grupo,
                  grupoIndex
                ) => (
                  <article
                    className="checklist-group"
                    key={
                      grupo.etapa
                    }
                  >
                    <div className="checklist-group-header">
                      <div className="step-number">
                        {grupoIndex +
                          1}
                      </div>

                      <div>
                        <h4>
                          {
                            grupo.etapa
                          }
                        </h4>

                        <p>
                          {
                            grupo.items
                              .length
                          }{" "}
                          evidencias
                        </p>
                      </div>
                    </div>

                    <div className="checklist-items">
                      {grupo.items.map(
                        (
                          item,
                          itemIndex
                        ) => {
                          const registro =
                            evidenciasCompletadas[
                              item.id
                            ];

                          return (
                            <button
                              className={`evidence-item ${
                                registro
                                  ? "evidence-completed"
                                  : ""
                              }`}
                              key={
                                item.id
                              }
                              onClick={() =>
                                abrirEvidencia(
                                  item,
                                  grupo.etapa
                                )
                              }
                            >
                              <div
                                className={`evidence-status ${
                                  registro
                                    ? "completed"
                                    : ""
                                }`}
                              >
                                {registro
                                  ? "✓"
                                  : itemIndex +
                                    1}
                              </div>

                              <div className="evidence-info">
                                <span className="evidence-title">
                                  {
                                    item.titulo
                                  }
                                </span>

                                {registro ? (
                                  <span
                                    className={`inline-status ${obtenerEstadoClase(
                                      registro.estado
                                    )}`}
                                  >
                                    {obtenerEstadoTexto(
                                      registro.estado
                                    )}
                                  </span>
                                ) : (
                                  <span className="evidence-pending">
                                    Pendiente
                                  </span>
                                )}
                              </div>

                              <span className="evidence-arrow">
                                ›
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </article>
                )
              )}
            </div>
          </section>
        </main>
      </div>
    );
  }

  /* ======================================================
     TÉCNICO: LISTA DE TRABAJOS
     ====================================================== */

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <p className="brand-small">
            FORCE TELECOM
          </p>

          <h1>
            Evidencias Técnicas
          </h1>
        </div>

        <div className="avatar">
          {iniciales}
        </div>
      </header>

      <main className="content">
        <section className="welcome">
          <p className="welcome-label">
            Bienvenido
          </p>

          <h2>
            {
              perfil.nombre_completo
            }
          </h2>

          <p className="welcome-text">
            Estos son los trabajos que tienes actualmente asignados.
          </p>
        </section>

        {errorSupabase && (
          <div className="supabase-error">
            ⚠ {errorSupabase}
          </div>
        )}

        <section className="section">
          <div className="section-header">
            <h3>
              Mis trabajos
            </h3>

            <span>
              {trabajos.length}
            </span>
          </div>

          {cargando ? (
            <div className="empty-supervisor">
              Cargando trabajos...
            </div>
          ) : trabajos.length ===
            0 ? (
            <div className="empty-supervisor">
              <span>
                📋
              </span>

              <h3>
                Sin trabajos asignados
              </h3>

              <p>
                Cuando te asignen un trabajo en Supabase aparecerá aquí automáticamente.
              </p>
            </div>
          ) : (
            <div className="jobs-list">
              {trabajos.map(
                (trabajo) => (
                  <article
                    className="job-card"
                    key={
                      trabajo.id
                    }
                  >
                    <div className="job-card-top">
                      <div className="job-icon">
                        ⚡
                      </div>

                      <div className="job-info">
                        <p className="job-type">
                          {trabajo
                            .tipos_proyecto
                            ?.nombre ||
                            "Proyecto"}
                        </p>

                        <h4>
                          {
                            trabajo.codigo
                          }
                        </h4>

                        <p className="job-location">
                          {trabajo.equipo ||
                            "Equipo no especificado"}
                        </p>

                        <p className="job-location">
                          📍{" "}
                          {trabajo
                            .ubicacion_referencia ||
                            "Sin ubicación"}
                        </p>
                      </div>
                    </div>

                    <div className="job-status-row">
                      <span className="status-badge">
                        {obtenerEstadoTexto(
                          trabajo.estado
                        )}
                      </span>
                    </div>

                    <button
                      className="primary-button"
                      onClick={() =>
                        abrirTrabajoTecnico(
                          trabajo
                        )
                      }
                    >
                      Abrir trabajo
                      <span>
                        →
                      </span>
                    </button>
                  </article>
                )
              )}
            </div>
          )}
        </section>

        <button
          className="logout-button"
          onClick={
            cerrarSesion
          }
        >
          Cerrar sesión
        </button>
      </main>
    </div>
  );
}

export default Sistema;