/**
 * Reglas de negocio utilizadas por la interfaz y por las pruebas automáticas CPF.
 * Funciones puras: no acceden a Supabase, Auth, Storage ni geolocalización.
 */
export function dimensionesValidas(ancho, alto) {
  return Number.isFinite(ancho) && Number.isFinite(alto) &&
    Math.max(ancho, alto) >= 800 && Math.min(ancho, alto) >= 600;
}

export function brilloValido(brillo) {
  return Number.isFinite(brillo) && brillo >= 35 && brillo <= 230;
}

export function evaluarChecklist(contenido, fotos = []) {
  const requisitos = (contenido?.etapas || []).flatMap(etapa => etapa.requisitos || []);
  const obligatorios = requisitos.filter(req => req.obligatorio);
  const cubiertos = obligatorios.filter(req => {
    const minimo = Math.max(1, Number(req.min_fotos || 0));
    return fotos.filter(f => String(f.requisito_id) === String(req.id)).length >= minimo;
  });
  return {
    requisitosObligatorios: obligatorios.length,
    requisitosCubiertos: cubiertos.length,
    completo: cubiertos.length === obligatorios.length,
  };
}

export function puedeRevisarFoto(estadoEnvio, estadoFoto) {
  return estadoEnvio === "enviado" && estadoFoto === "pendiente_revision";
}

export function puedeHabilitarCorreccion(estadoEnvio, fotos) {
  return estadoEnvio === "revisado" && fotos.some(f => f.estado === "observada");
}

export function puedeCorregirFoto(estadoEnvio, estadoFoto) {
  return estadoEnvio === "correccion" && estadoFoto === "observada";
}

export function puedeFinalizarFotos(estadoEnvio, fotos) {
  return estadoEnvio === "revisado" && fotos.length > 0 &&
    fotos.every(f => f.estado === "aprobada");
}

export function calcularKpisPrimerCiclo(ciclos = []) {
  const conObligatorios = ciclos.filter(c => Number(c.requisitos_obligatorios) > 0);
  const suma = (arr, campo) => arr.reduce((total, c) => total + Number(c[campo] || 0), 0);
  const req = suma(conObligatorios, "requisitos_obligatorios");
  const cubiertos = suma(conObligatorios, "requisitos_cubiertos");
  const revisados = ciclos.filter(c => c.primera_revision_en && Number(c.fotos_revisadas_primera_revision) > 0);
  const fotosRevisadas = suma(revisados, "fotos_revisadas_primera_revision");
  const fotosAprobadas = suma(revisados, "fotos_aprobadas_primera_revision");
  const tiempos = revisados.map(c => (
    new Date(c.primera_revision_en).getTime() - new Date(c.primer_envio_en).getTime()
  ) / 3600000).filter(n => Number.isFinite(n) && n >= 0);
  const sinReproceso = revisados.filter(c => Number(c.fotos_observadas_primera_revision) === 0).length;
  return {
    pce: req > 0 ? cubiertos / req * 100 : null,
    tpr: tiempos.length ? tiempos.reduce((a, b) => a + b, 0) / tiempos.length : null,
    pev: fotosRevisadas > 0 ? fotosAprobadas / fotosRevisadas * 100 : null,
    ptsr: revisados.length ? sinReproceso / revisados.length * 100 : null,
    muestraPce: conObligatorios.length,
    muestraTpr: tiempos.length,
    muestraPev: fotosRevisadas,
    muestraPtsr: revisados.length,
  };
}

/** Contabiliza casos ejecutados. No incluye casos omitidos, simulados o pendientes. */
export function calcularCpf(casos = []) {
  const ejecutados = casos.filter(c => c.estado === "aprobado" || c.estado === "fallido");
  const aprobados = ejecutados.filter(c => c.estado === "aprobado").length;
  return {
    aprobados,
    ejecutados: ejecutados.length,
    fallidos: ejecutados.length - aprobados,
    porcentaje: ejecutados.length ? aprobados / ejecutados.length * 100 : null,
  };
}
