import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import "./App.css";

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
        titulo: "Recorrido Fuente A y Fuente B - foto sin editar",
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
        titulo: "Recorrido Fuente A y Fuente B - foto editada",
        descripcion:
          "Tomar o seleccionar la fotografía del recorrido y señalar visualmente el trayecto de las fuentes A y B.",
        recomendaciones: [
          "El recorrido debe quedar claramente señalado.",
          "No ocultar componentes importantes de la instalación.",
        ],
      },
      {
        id: "tierra-original",
        titulo: "Recorrido de puesta a tierra - foto sin editar",
        descripcion:
          "Fotografiar el recorrido del cable de puesta a tierra desde la OLT hasta la barra GND.",
        recomendaciones: [
          "Mostrar el recorrido completo.",
          "Incluir la conexión en la OLT y la barra GND cuando sea posible.",
        ],
      },
      {
        id: "tierra-editada",
        titulo: "Recorrido de puesta a tierra - foto editada",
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
        titulo: "Fuente A - lado Tablero / Rectificador",
        descripcion:
          "Fotografiar la etiqueta correspondiente a Fuente A en el tablero o rectificador.",
        recomendaciones: [
          "La identificación debe ser visible y legible.",
        ],
      },
      {
        id: "etiqueta-b-tablero",
        titulo: "Fuente B - lado Tablero / Rectificador",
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
        titulo: "Corriente en Tablero DC - Fuente A",
        descripcion:
          "Registrar mediante fotografía la medición de corriente correspondiente a Fuente A antes del energizado.",
        recomendaciones: [
          "El valor del instrumento debe ser legible.",
          "Evitar movimiento durante la captura.",
        ],
      },
      {
        id: "antes-corriente-b",
        titulo: "Corriente en Tablero DC - Fuente B",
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
        titulo: "Corriente en Tablero DC - Fuente A",
        descripcion:
          "Registrar la corriente de Fuente A después del energizado.",
        recomendaciones: [
          "El valor mostrado debe ser legible.",
        ],
      },
      {
        id: "despues-tablero-corriente-b",
        titulo: "Corriente en Tablero DC - Fuente B",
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
        titulo: "Foto frontal de OLT energizada",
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
        titulo: "Tablero / Rectificador energizado - Fuente A",
        descripcion:
          "Fotografiar el tablero o rectificador luego del energizado correspondiente a Fuente A.",
        recomendaciones: [
          "Mostrar claramente el estado de operación.",
        ],
      },
      {
        id: "tablero-energizado-b",
        titulo: "Tablero / Rectificador energizado - Fuente B",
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
        titulo: "Operación solo con Fuente A - foto de ambas fuentes",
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
        titulo: "Operación solo con Fuente B - foto de ambas fuentes",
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

function App() {
  const [modo, setModo] = useState("tecnico");
  const [pantalla, setPantalla] = useState("inicio");

  const [evidenciaSeleccionada, setEvidenciaSeleccionada] =
    useState(null);

  const [fotoSeleccionada, setFotoSeleccionada] =
    useState(null);

  const [fotoPreview, setFotoPreview] =
    useState(null);

  const [miniaturaBlob, setMiniaturaBlob] =
    useState(null);

  const [miniaturaPreview, setMiniaturaPreview] =
    useState(null);

  const [datosMiniatura, setDatosMiniatura] =
    useState(null);

  const [analizando, setAnalizando] =
    useState(false);

  const [resultadoCalidad, setResultadoCalidad] =
    useState(null);

  const [registrando, setRegistrando] =
    useState(false);

  const [guardando, setGuardando] =
    useState(false);

  const [registroEvidencia, setRegistroEvidencia] =
    useState(null);

  const [errorGPS, setErrorGPS] =
    useState("");

  const [errorSupabase, setErrorSupabase] =
    useState("");

  const [trabajoId, setTrabajoId] =
    useState(null);

  const [evidenciasCompletadas, setEvidenciasCompletadas] =
    useState({});

  const [evidenciaSupervisor, setEvidenciaSupervisor] =
    useState(null);

  const [urlSupervisor, setUrlSupervisor] =
    useState(null);

  const [cargandoSupervisor, setCargandoSupervisor] =
    useState(false);

  const numeroCompletadas =
    Object.keys(evidenciasCompletadas).length;

  const numeroPendientes =
    totalEvidencias - numeroCompletadas;

  const numeroAprobadas =
    Object.values(evidenciasCompletadas).filter(
      (e) => e.estado === "aprobada"
    ).length;

  const numeroObservadas =
    Object.values(evidenciasCompletadas).filter(
      (e) => e.estado === "observada"
    ).length;

  const porcentaje =
    totalEvidencias > 0
      ? Math.round(
          (numeroCompletadas / totalEvidencias) * 100
        )
      : 0;

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  const cargarDatosIniciales = async () => {
    setErrorSupabase("");

    try {
      const {
        data: trabajo,
        error: errorTrabajo,
      } = await supabase
        .from("trabajos")
        .select("id,codigo,equipo,estado")
        .eq("codigo", "POWER-0001")
        .single();

      if (errorTrabajo) {
        throw errorTrabajo;
      }

      setTrabajoId(trabajo.id);

      const {
        data: evidencias,
        error: errorEvidencias,
      } = await supabase
        .from("evidencias")
        .select("*")
        .eq("trabajo_id", trabajo.id)
        .order("id");

      if (errorEvidencias) {
        throw errorEvidencias;
      }

      const convertidas = {};

      evidencias.forEach((evidencia) => {
        convertidas[
          evidencia.evidencia_codigo
        ] = evidencia;
      });

      setEvidenciasCompletadas(
        convertidas
      );
    } catch (error) {
      console.error(error);

      setErrorSupabase(
        "No se pudo conectar con Supabase."
      );
    }
  };

  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo);

    setPantalla(
      nuevoModo === "tecnico"
        ? "inicio"
        : "supervisor"
    );

    setEvidenciaSeleccionada(null);
    setEvidenciaSupervisor(null);
    setUrlSupervisor(null);
  };

  const limpiarFotoTemporal = () => {
    if (fotoPreview) {
      URL.revokeObjectURL(fotoPreview);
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
    setPantalla("evidencia");
  };

  const cargarImagenDesdeArchivo = (
    archivo
  ) => {
    return new Promise(
      (resolve, reject) => {
        const imagen = new Image();

        const url =
          URL.createObjectURL(
            archivo
          );

        imagen.onload = () => {
          URL.revokeObjectURL(url);
          resolve(imagen);
        };

        imagen.onerror = () => {
          URL.revokeObjectURL(url);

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

  const manejarFoto = async (
    event
  ) => {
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

  const generarMiniatura = async (
    archivo
  ) => {
    try {
      const imagen =
        await cargarImagenDesdeArchivo(
          archivo
        );

      const maxDimension = 1280;

      let ancho =
        imagen.naturalWidth;

      let alto =
        imagen.naturalHeight;

      if (
        ancho > maxDimension ||
        alto > maxDimension
      ) {
        if (ancho >= alto) {
          const proporcion =
            maxDimension / ancho;

          ancho =
            maxDimension;

          alto =
            Math.round(
              alto * proporcion
            );
        } else {
          const proporcion =
            maxDimension / alto;

          alto =
            maxDimension;

          ancho =
            Math.round(
              ancho * proporcion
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
        URL.createObjectURL(blob);

      const ahorro =
        archivo.size > 0
          ? Math.round(
              (1 -
                blob.size /
                  archivo.size) *
                100
            )
          : 0;

      setMiniaturaBlob(blob);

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
      console.error(error);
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
          anchoOriginal >= 800 &&
          altoOriginal >= 600;

        const maxAnalisis = 500;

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
          let i = 0, p = 0;
          i < pixeles.length;
          i += 4, p++
        ) {
          const r =
            pixeles[i];

          const g =
            pixeles[i + 1];

          const b =
            pixeles[i + 2];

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
              grises[
                indice
              ];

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
        console.error(error);

        setResultadoCalidad({
          error: true,
          calidadGeneral: false,
        });
      } finally {
        setAnalizando(false);
      }
    };

  const formatearFechaHora = (
    fecha
  ) => {
    return new Intl.DateTimeFormat(
      "es-PE",
      {
        dateStyle: "medium",
        timeStyle: "medium",
      }
    ).format(fecha);
  };

  const confirmarFoto = () => {
    if (!fotoSeleccionada) {
      return;
    }

    if (
      !resultadoCalidad
        ?.calidadGeneral
    ) {
      alert(
        "La fotografía no supera las validaciones."
      );

      return;
    }

    setRegistrando(true);
    setErrorGPS("");

    const fechaActual =
      new Date();

    if (
      !navigator.geolocation
    ) {
      setRegistroEvidencia({
        fechaISO:
          fechaActual.toISOString(),

        fechaLegible:
          formatearFechaHora(
            fechaActual
          ),

        latitud: null,
        longitud: null,
        precision: null,
      });

      setErrorGPS(
        "Este dispositivo no permite obtener ubicación."
      );

      setRegistrando(false);

      return;
    }

    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        setRegistroEvidencia({
          fechaISO:
            fechaActual.toISOString(),

          fechaLegible:
            formatearFechaHora(
              fechaActual
            ),

          latitud:
            posicion.coords
              .latitude,

          longitud:
            posicion.coords
              .longitude,

          precision:
            posicion.coords
              .accuracy,
        });

        setRegistrando(false);
      },

      () => {
        setRegistroEvidencia({
          fechaISO:
            fechaActual.toISOString(),

          fechaLegible:
            formatearFechaHora(
              fechaActual
            ),

          latitud: null,
          longitud: null,
          precision: null,
        });

        setErrorGPS(
          "No se pudo obtener la ubicación."
        );

        setRegistrando(false);
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const guardarEvidencia =
    async () => {
      if (
        !trabajoId ||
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
          `POWER-0001/${evidenciaSeleccionada.id}/preview.jpg`;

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

        if (errorStorage) {
          throw new Error(
            `Error al subir miniatura: ${errorStorage.message}`
          );
        }

        const registro = {
          trabajo_id:
            trabajoId,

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

          ancho_imagen:
            resultadoCalidad.ancho,

          alto_imagen:
            resultadoCalidad.alto,

          brillo:
            resultadoCalidad.brilloPromedio,

          nitidez:
            resultadoCalidad.nitidez,

          foto_original_nombre:
            fotoSeleccionada?.name ||
            null,

          miniatura_url:
            rutaMiniatura,

          observacion: null,
        };

        const {
          data,
          error: errorDB,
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

        if (errorDB) {
          throw errorDB;
        }

        setEvidenciasCompletadas(
          (anteriores) => ({
            ...anteriores,

            [evidenciaSeleccionada.id]:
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
        console.error(error);

        setErrorSupabase(
          error.message ||
            "No se pudo guardar la evidencia."
        );
      } finally {
        setGuardando(false);
      }
    };

  const formatearPeso = (
    bytes
  ) => {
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

  const abrirSupervisorEvidencia =
    async (evidencia) => {
      setCargandoSupervisor(true);

      setEvidenciaSupervisor(
        evidencia
      );

      setUrlSupervisor(null);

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

        if (!error) {
          setUrlSupervisor(
            data.signedUrl
          );
        } else {
          console.error(error);
        }
      }

      setCargandoSupervisor(false);

      setPantalla(
        "supervisor-evidencia"
      );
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

        setEvidenciasCompletadas(
          (anteriores) => ({
            ...anteriores,

            [data.evidencia_codigo]:
              data,
          })
        );

        setEvidenciaSupervisor(
          data
        );
      } catch (error) {
        console.error(error);

        setErrorSupabase(
          `No se pudo actualizar la evidencia: ${error.message}`
        );
      } finally {
        setGuardando(false);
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

  const obtenerEstadoTexto = (
    estado
  ) => {
    switch (estado) {
      case "aprobada":
        return "Aprobada";

      case "observada":
        return "Observada";

      case "pendiente_revision":
        return "Pendiente de revisión";

      default:
        return "Completada";
    }
  };

  const obtenerEstadoClase = (
    estado
  ) => {
    switch (estado) {
      case "aprobada":
        return "status-approved";

      case "observada":
        return "status-observed";

      default:
        return "status-review";
    }
  };

  /* =========================================================
     SUPERVISOR - DETALLE DE EVIDENCIA
     ========================================================= */

  if (
    modo === "supervisor" &&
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
                "supervisor"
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
              SUPERVISOR
            </p>

            <h1>
              Revisión
            </h1>
          </div>

          <div className="avatar supervisor-avatar">
            S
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
                No se pudo cargar
                la miniatura.
              </div>
            )}

            <p className="private-photo-note">
              🔒 Imagen almacenada
              en un bucket privado.
            </p>
          </section>

          <section className="review-data-card">
            <h3>
              Información registrada
            </h3>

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

            <div className="review-data-row">
              <span>
                👷 Técnico
              </span>

              <strong>
                Renato Ortega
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

  /* =========================================================
     PANEL SUPERVISOR
     ========================================================= */

  if (
    modo === "supervisor" &&
    pantalla === "supervisor"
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
            S
          </div>
        </header>

        <main className="content">
          <div className="role-switch">
            <button
              onClick={() =>
                cambiarModo(
                  "tecnico"
                )
              }
            >
              👷 Técnico
            </button>

            <button className="role-active">
              🛡 Supervisor
            </button>
          </div>

          <section className="supervisor-welcome">
            <p>
              Panel de control
            </p>

            <h2>
              POWER-0001
            </h2>

            <span>
              POWER ON · Huawei
              MA5800-X15
            </span>
          </section>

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
                Progreso del técnico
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
              {totalEvidencias} evidencias
              recibidas.
            </p>
          </section>

          <section className="section">
            <div className="section-header">
              <h3>
                Evidencias recibidas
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
                  Las fotografías
                  enviadas por los
                  técnicos aparecerán
                  aquí.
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

                      <div className="evidence-arrow">
                        ›
                      </div>
                    </button>
                  )
                )}
              </div>
            )}
          </section>
        </main>
      </div>
    );
  }

  /* =========================================================
     TÉCNICO - DETALLE EVIDENCIA
     ========================================================= */

  if (
    modo === "tecnico" &&
    pantalla === "evidencia" &&
    evidenciaSeleccionada
  ) {
    const registroActual =
      evidenciasCompletadas[
        evidenciaSeleccionada.id
      ];

    const yaCompletada =
      Boolean(registroActual);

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
              POWER ON
            </p>

            <h1>
              Evidencia
            </h1>
          </div>

          <div className="avatar">
            RT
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

            {yaCompletada && (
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
              <span>
                📷
              </span>

              {yaCompletada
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
                  alt="Evidencia original"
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
                          VERSIÓN
                          OPTIMIZADA
                        </p>

                        <h3>
                          Miniatura
                          para la nube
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
                      VALIDACIÓN
                      AUTOMÁTICA
                    </p>

                    <h3>
                      Calidad de
                      fotografía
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

              <div className="photo-actions standalone-actions">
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
              Datos de la evidencia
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
              <span>
                📍
              </span>

              <div>
                <strong>
                  GPS
                </strong>

                {registroEvidencia?.latitud !=
                null ? (
                  <>
                    <p>
                      {
                        registroEvidencia.latitud
                      }
                    </p>

                    <p>
                      {
                        registroEvidencia.longitud
                      }
                    </p>
                  </>
                ) : (
                  <p>
                    {errorGPS ||
                      "Pendiente"}
                  </p>
                )}
              </div>
            </div>
          </section>

          {errorSupabase && (
            <div className="supabase-error">
              ⚠{" "}
              {
                errorSupabase
              }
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
                !miniaturaBlob
              }
            >
              {guardando
                ? "Guardando..."
                : "☁ Enviar evidencia"}
            </button>
          )}
        </main>
      </div>
    );
  }

  /* =========================================================
     CHECKLIST TÉCNICO
     ========================================================= */

  if (
    modo === "tecnico" &&
    pantalla === "power-on"
  ) {
    return (
      <div className="app">
        <header className="topbar project-topbar">
          <button
            className="back-button"
            onClick={() =>
              setPantalla(
                "inicio"
              )
            }
          >
            ←
          </button>

          <div>
            <p className="brand-small">
              FORCE TELECOM
            </p>

            <h1>
              POWER ON
            </h1>
          </div>

          <div className="avatar">
            RT
          </div>
        </header>

        <main className="content">
          <section className="project-summary-card">
            <p className="project-label">
              Proyecto piloto
            </p>

            <h2>
              OLT MA5800-X15
            </h2>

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

            <div className="progress-counter">
              {numeroCompletadas} de{" "}
              {totalEvidencias}
            </div>
          </section>

          <section className="section">
            <div className="section-header">
              <h3>
                Checklist
              </h3>

              <span>
                {
                  numeroCompletadas
                }{" "}
                completadas
              </span>
            </div>

            <div className="checklist">
              {evidenciasPowerOn.map(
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
                              item
                                .id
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

  /* =========================================================
     INICIO TÉCNICO
     ========================================================= */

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
          RT
        </div>
      </header>

      <main className="content">
        <div className="role-switch">
          <button className="role-active">
            👷 Técnico
          </button>

          <button
            onClick={() =>
              cambiarModo(
                "supervisor"
              )
            }
          >
            🛡 Supervisor
          </button>
        </div>

        <section className="welcome">
          <p className="welcome-label">
            Bienvenido
          </p>

          <h2>
            Renato
          </h2>

          <p className="welcome-text">
            Revisa tus trabajos
            asignados y completa las
            evidencias requeridas.
          </p>
        </section>

        <section className="section">
          <div className="section-header">
            <h3>
              Mis trabajos
            </h3>

            <span>
              1 activo
            </span>
          </div>

          <article className="job-card">
            <div className="job-card-top">
              <div className="job-icon">
                ⚡
              </div>

              <div className="job-info">
                <p className="job-type">
                  POWER ON
                </p>

                <h4>
                  OLT MA5800-X15
                </h4>

                <p className="job-location">
                  POWER-0001 ·
                  Operaciones
                </p>
              </div>
            </div>

            <div className="job-status-row">
              <span className="status-badge">
                En proceso
              </span>

              <span className="progress-text">
                {porcentaje}%
              </span>
            </div>

            <div className="progress-bar">
              <div
                className="progress-value"
                style={{
                  width: `${porcentaje}%`,
                }}
              />
            </div>

            <div className="job-summary">
              <div>
                <strong>
                  {
                    numeroCompletadas
                  }
                </strong>

                <span>
                  Enviadas
                </span>
              </div>

              <div>
                <strong>
                  {
                    numeroPendientes
                  }
                </strong>

                <span>
                  Pendientes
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

            <button
              className="primary-button"
              onClick={() =>
                setPantalla(
                  "power-on"
                )
              }
            >
              Continuar trabajo
              <span>
                →
              </span>
            </button>
          </article>
        </section>
      </main>
    </div>
  );
}

export default App;